import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";
import { roundMoney } from "@/lib/server/formatters";
import { normalizeBdPhone11 } from "@/lib/server/courierBooking";

function parseNotesJson(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function summarizeOrders(orders = []) {
  let deliveredCount = 0;
  let deliveredSpent = 0;
  let activeCount = 0;
  let cancelledReturnedCount = 0;
  let totalSpent = 0;
  let latestTrackingNumber = null;

  for (const o of orders) {
    if (o.status === "DELIVERED") {
      deliveredCount += 1;
      deliveredSpent = roundMoney(deliveredSpent + Number(o.total || 0));
    }
    if (["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)) {
      cancelledReturnedCount += 1;
    } else {
      totalSpent = roundMoney(totalSpent + Number(o.total || 0));
      if (o.status !== "DELIVERED") activeCount += 1;
    }
    if (!latestTrackingNumber && o.trackingNumber) {
      latestTrackingNumber = o.trackingNumber;
    }
  }

  return {
    ordersCount: orders.length,
    deliveredCount,
    deliveredSpent,
    activeCount,
    cancelledReturnedCount,
    totalSpent,
    latestTrackingNumber,
    lastOrderNumber: orders[0]?.orderNumber || null,
    lastOrderStatus: orders[0]?.status || null,
    lastOrderSource: orders[0]?.source || null,
    lastOrderDate: orders[0]?.createdAt || null,
  };
}

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const group = searchParams.get("group") || "";
    const q = sanitizeText(searchParams.get("q") || "", 120);
    const qLower = q.toLowerCase();

    const [users, guestOrders, crmProfiles, chatThreads] = await Promise.all([
      prisma.user.findMany({
        where: {
          userType: "CUSTOMER",
          deletedAt: null,
          ...(group && group !== "ALL" ? { customerGroup: group } : {}),
          ...(q
            ? {
                OR: [
                  { name: { contains: q } },
                  { phone: { contains: q } },
                  { email: { contains: q } },
                ],
              }
            : {}),
        },
        include: {
          addresses: true,
          orders: { where: { deletedAt: null }, orderBy: { createdAt: "desc" } },
          customerNotes: { orderBy: { createdAt: "desc" }, include: { author: { select: { name: true } } } },
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.order.findMany({
        where: { isGuest: true, deletedAt: null },
        orderBy: { createdAt: "desc" },
      }),
      prisma.customerCrmProfile.findMany(),
      prisma.chatThread.findMany({
        where: { customerPhone: { not: null } },
        select: { id: true, customerPhone: true, channel: true, lastMessageAt: true },
        orderBy: { lastMessageAt: "desc" },
      }),
    ]);

    const crmMap = new Map(crmProfiles.map((p) => [p.phone, p]));
    const chatByPhone = new Map();
    for (const th of chatThreads) {
      const p = normalizeBdPhone11(th.customerPhone);
      if (!p) continue;
      if (!chatByPhone.has(p)) {
        chatByPhone.set(p, { count: 0, latestThreadId: th.id, latestChannel: th.channel });
      }
      chatByPhone.get(p).count += 1;
    }

    const registeredCustomers = users.map((u) => {
      const normPhone = normalizeBdPhone11(u.phone);
      const crm = normPhone ? crmMap.get(normPhone) : null;
      const chatInfo = normPhone ? chatByPhone.get(normPhone) : null;
      const stats = summarizeOrders(u.orders);
      const extraNotes = crm ? parseNotesJson(crm.notesJson) : [];
      const mergedNotes = [
        ...u.customerNotes.map((n) => ({
          id: n.id,
          note: n.note,
          authorName: n.author?.name || "Admin",
          createdAt: n.createdAt,
        })),
        ...extraNotes,
      ];

      return {
        id: u.id,
        isGuest: false,
        name: u.name,
        nameBn: u.nameBn,
        email: u.email,
        phone: u.phone,
        normPhone,
        customerGroup: stats.totalSpent >= 10000 ? "VIP" : u.customerGroup,
        isBlocked: u.isBlocked,
        loyaltyPoints: u.loyaltyPoints,
        storeCredit: u.storeCredit,
        ...stats,
        crmStage: crm?.crmStage || (stats.deliveredCount > 0 ? "DELIVERED" : stats.ordersCount > 0 ? "CONFIRMED" : "NEW"),
        quality: crm?.quality || (stats.cancelledReturnedCount > 0 && stats.deliveredCount === 0 ? "RETURN_RISK" : "GOOD"),
        followUpAt: crm?.followUpAt || null,
        followUpNote: crm?.followUpNote || "",
        chatCount: chatInfo?.count || 0,
        latestThreadId: chatInfo?.latestThreadId || null,
        addresses: u.addresses,
        recentOrders: u.orders.slice(0, 8),
        notes: mergedNotes,
        createdAt: u.createdAt,
      };
    });

    // Aggregate unique Guest Customers by normalized 11-digit BD phone
    const guestOrderBuckets = new Map();
    for (const o of guestOrders) {
      const key = normalizeBdPhone11(o.customerPhone) || o.customerPhone;
      if (!key) continue;
      if (!guestOrderBuckets.has(key)) {
        guestOrderBuckets.set(key, {
          phone: key,
          name: o.customerName,
          email: o.customerEmail || "",
          district: o.district,
          address: o.address,
          createdAt: o.createdAt,
          orders: [],
        });
      }
      guestOrderBuckets.get(key).orders.push(o);
    }

    const guests = [];
    for (const [key, bucket] of guestOrderBuckets.entries()) {
      if (
        qLower &&
        !String(bucket.name || "").toLowerCase().includes(qLower) &&
        !String(key).toLowerCase().includes(qLower) &&
        !String(bucket.email || "").toLowerCase().includes(qLower)
      ) {
        continue;
      }
      const crm = crmMap.get(key);
      const chatInfo = chatByPhone.get(key);
      const stats = summarizeOrders(bucket.orders);
      const defaultStage =
        stats.deliveredCount > 1
          ? "REPEAT_VIP"
          : stats.deliveredCount === 1
            ? "DELIVERED"
            : stats.activeCount > 0
              ? "CONFIRMED"
              : "RETURN_RISK";

      guests.push({
        id: `guest-${key}`,
        isGuest: true,
        name: crm?.name || bucket.name,
        email: bucket.email,
        phone: key,
        normPhone: key,
        customerGroup: stats.totalSpent >= 10000 ? "VIP" : "GUEST",
        isBlocked: false,
        loyaltyPoints: 0,
        storeCredit: 0,
        ...stats,
        crmStage: crm?.crmStage || defaultStage,
        quality:
          crm?.quality ||
          (stats.deliveredCount >= 2
            ? "VIP_GREAT"
            : stats.cancelledReturnedCount > 0 && stats.deliveredCount === 0
              ? "RETURN_RISK"
              : "GOOD"),
        followUpAt: crm?.followUpAt || null,
        followUpNote: crm?.followUpNote || "",
        chatCount: chatInfo?.count || 0,
        latestThreadId: chatInfo?.latestThreadId || null,
        addresses: [{ district: bucket.district, streetAddress: bucket.address }],
        recentOrders: bucket.orders.slice(0, 8),
        notes: crm ? parseNotesJson(crm.notesJson) : [],
        createdAt: bucket.createdAt,
      });
    }

    return NextResponse.json({
      customers: registeredCustomers,
      guests,
    });
  } catch (err) {
    console.error("GET /api/customers error:", err);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { customerId, action } = body;
    const rawPhone = body.phone || (String(customerId || "").startsWith("guest-") ? String(customerId).slice(6) : "");
    const normPhone = normalizeBdPhone11(rawPhone);
    const isGuestTarget = Boolean(body.isGuest || String(customerId || "").startsWith("guest-"));

    if (!customerId && !normPhone) {
      return NextResponse.json({ error: "Customer ID or phone is required." }, { status: 400 });
    }

    // Add CRM note (works for BOTH Registered and Guest customers)
    if (action === "add_note") {
      const cleanNote = sanitizeText(body.note, 800);
      if (!cleanNote) {
        return NextResponse.json({ error: "Note text required." }, { status: 400 });
      }
      if (!isGuestTarget && customerId && !String(customerId).startsWith("guest-")) {
        const note = await prisma.customerNote.create({
          data: {
            customerId,
            authorId: user.id,
            note: cleanNote,
          },
          include: { author: { select: { name: true } } },
        });
        return NextResponse.json({ note });
      }
      if (normPhone) {
        const existing = await prisma.customerCrmProfile.findUnique({ where: { phone: normPhone } });
        const prevNotes = existing ? parseNotesJson(existing.notesJson) : [];
        const newNote = {
          id: `n_${Date.now()}`,
          note: cleanNote,
          authorName: user.name || "Admin",
          createdAt: new Date().toISOString(),
        };
        const updated = await prisma.customerCrmProfile.upsert({
          where: { phone: normPhone },
          update: { notesJson: JSON.stringify([newNote, ...prevNotes].slice(0, 50)) },
          create: {
            phone: normPhone,
            name: sanitizeText(body.name || "", 150) || normPhone,
            notesJson: JSON.stringify([newNote]),
          },
        });
        return NextResponse.json({ note: newNote, profile: updated });
      }
    }

    // CRM stage / quality / followUpAt / followUpNote (persisted by phone in CustomerCrmProfile)
    if (
      body.crmStage !== undefined ||
      body.quality !== undefined ||
      body.followUpAt !== undefined ||
      body.followUpNote !== undefined
    ) {
      if (!normPhone) {
        return NextResponse.json({ error: "Customer phone is required for CRM updates." }, { status: 400 });
      }
      const followUpAtVal =
        body.followUpAt === "" || body.followUpAt === null
          ? null
          : body.followUpAt
            ? new Date(body.followUpAt)
            : undefined;

      const profile = await prisma.customerCrmProfile.upsert({
        where: { phone: normPhone },
        update: {
          ...(body.name ? { name: sanitizeText(body.name, 150) } : {}),
          ...(body.crmStage ? { crmStage: sanitizeText(body.crmStage, 32).toUpperCase() } : {}),
          ...(body.quality ? { quality: sanitizeText(body.quality, 32).toUpperCase() } : {}),
          ...(followUpAtVal !== undefined ? { followUpAt: followUpAtVal } : {}),
          ...(body.followUpNote !== undefined ? { followUpNote: sanitizeText(body.followUpNote, 1000) || null } : {}),
        },
        create: {
          phone: normPhone,
          name: sanitizeText(body.name || "", 150) || normPhone,
          crmStage: sanitizeText(body.crmStage || "NEW", 32).toUpperCase(),
          quality: sanitizeText(body.quality || "GOOD", 32).toUpperCase(),
          followUpAt: followUpAtVal ?? null,
          followUpNote: body.followUpNote ? sanitizeText(body.followUpNote, 1000) : null,
        },
      });

      // Keep linked ChatThreads synced
      await prisma.chatThread
        .updateMany({
          where: { customerPhone: normPhone },
          data: {
            ...(body.crmStage ? { crmStage: profile.crmStage } : {}),
            ...(body.quality ? { customerQuality: profile.quality } : {}),
            ...(followUpAtVal !== undefined ? { followUpAt: profile.followUpAt } : {}),
            ...(body.followUpNote !== undefined ? { followUpNote: profile.followUpNote } : {}),
          },
        })
        .catch(() => {});

      await logAdminActivity({
        userId: user.id,
        action: "UPDATE_CUSTOMER_CRM",
        entityType: "CustomerCrmProfile",
        entityId: normPhone,
        details: { crmStage: profile.crmStage, quality: profile.quality, followUpAt: profile.followUpAt },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ profile });
    }

    if (isGuestTarget || !customerId || String(customerId).startsWith("guest-")) {
      return NextResponse.json({ error: "Account blocking/points apply to registered users only." }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: customerId },
      data: {
        ...(body.isBlocked !== undefined ? { isBlocked: Boolean(body.isBlocked) } : {}),
        ...(body.customerGroup ? { customerGroup: sanitizeText(body.customerGroup, 30) } : {}),
        ...(body.storeCredit !== undefined ? { storeCredit: Number(body.storeCredit) } : {}),
        ...(body.loyaltyPoints !== undefined ? { loyaltyPoints: Math.max(0, Number(body.loyaltyPoints)) } : {}),
      },
    });

    await logAdminActivity({
      userId: user.id,
      action: "UPDATE_CUSTOMER",
      entityType: "User",
      entityId: customerId,
      details: { isBlocked: updated.isBlocked, group: updated.customerGroup },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ customer: updated });
  } catch (err) {
    console.error("PATCH /api/customers error:", err);
    return NextResponse.json({ error: "Customer update failed." }, { status: 500 });
  }
}
