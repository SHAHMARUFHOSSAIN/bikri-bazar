import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";
import { roundMoney } from "@/lib/server/formatters";

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const group = searchParams.get("group") || "";
    const q = sanitizeText(searchParams.get("q") || "", 120);

    const [users, guestOrders] = await Promise.all([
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
    ]);

    const registeredCustomers = users.map((u) => {
      const validOrders = u.orders.filter((o) => !["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status));
      const totalSpent = roundMoney(validOrders.reduce((s, o) => s + o.total, 0));
      return {
        id: u.id,
        isGuest: false,
        name: u.name,
        nameBn: u.nameBn,
        email: u.email,
        phone: u.phone,
        customerGroup: totalSpent >= 10000 ? "VIP" : u.customerGroup,
        isBlocked: u.isBlocked,
        loyaltyPoints: u.loyaltyPoints,
        storeCredit: u.storeCredit,
        ordersCount: u.orders.length,
        totalSpent,
        addresses: u.addresses,
        recentOrders: u.orders.slice(0, 5),
        notes: u.customerNotes,
        lastOrderDate: u.orders[0]?.createdAt || null,
        createdAt: u.createdAt,
      };
    });

    // Aggregate unique Guest Customers by phone
    const guestMap = new Map();
    for (const o of guestOrders) {
      const key = o.customerPhone;
      if (!guestMap.has(key)) {
        guestMap.set(key, {
          id: `guest-${key}`,
          isGuest: true,
          name: o.customerName,
          email: o.customerEmail || "",
          phone: o.customerPhone,
          customerGroup: "GUEST",
          isBlocked: false,
          loyaltyPoints: 0,
          storeCredit: 0,
          ordersCount: 0,
          totalSpent: 0,
          addresses: [{ district: o.district, streetAddress: o.address }],
          recentOrders: [],
          notes: [],
          lastOrderDate: o.createdAt,
          createdAt: o.createdAt,
        });
      }
      const g = guestMap.get(key);
      g.ordersCount += 1;
      if (!["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)) {
        g.totalSpent = roundMoney(g.totalSpent + o.total);
      }
      if (g.recentOrders.length < 5) g.recentOrders.push(o);
    }

    return NextResponse.json({
      customers: registeredCustomers,
      guests: Array.from(guestMap.values()),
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
    if (!customerId) return NextResponse.json({ error: "Customer ID required." }, { status: 400 });

    if (action === "add_note") {
      const note = await prisma.customerNote.create({
        data: {
          customerId,
          authorId: user.id,
          note: sanitizeText(body.note, 800),
        },
        include: { author: { select: { name: true } } },
      });
      return NextResponse.json({ note });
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
