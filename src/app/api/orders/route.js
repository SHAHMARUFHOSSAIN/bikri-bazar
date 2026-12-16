import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { formatOrderDto, roundMoney } from "@/lib/server/formatters";
import { sanitizeText, checkRateLimit, getClientIp, logAdminActivity } from "@/lib/server/security";
import { sendMetaCapiPurchase, sendTikTokCapiPurchase } from "@/lib/server/metaCapi";
import { bookOrderWithCourier, parseCourierConfig } from "@/lib/server/courierBooking";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const track = sanitizeText(searchParams.get("track") || "", 80).replace(/^#/, "");

    // Public order tracking by exact OrderNumber or Phone
    if (track) {
      const matches = await prisma.order.findMany({
        where: {
          deletedAt: null,
          OR: [{ orderNumber: track }, { customerPhone: track }],
        },
        include: { items: true, statusHistory: { orderBy: { createdAt: "asc" } }, shipments: true },
        orderBy: { createdAt: "desc" },
        take: 10,
      });
      return NextResponse.json({
        orders: matches.map(formatOrderDto),
      });
    }

    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    // Customers see only their own orders
    if (user.userType === "CUSTOMER") {
      const myOrders = await prisma.order.findMany({
        where: { userId: user.id, deletedAt: null },
        include: { items: true, statusHistory: { orderBy: { createdAt: "asc" } }, shipments: true },
        orderBy: { createdAt: "desc" },
      });
      return NextResponse.json({ orders: myOrders.map(formatOrderDto) });
    }

    // Staff requires orders.manage
    const { errorResponse } = await requireStaffPermission("orders.manage");
    if (errorResponse) return errorResponse;

    const status = sanitizeText(searchParams.get("status") || "", 40);
    const source = sanitizeText(searchParams.get("source") || "", 30).toUpperCase();
    const q = sanitizeText(searchParams.get("q") || "", 120);
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 50)));

    const where = { deletedAt: null };
    if (status && status !== "ALL") where.status = status;
    if (source && source !== "ALL") {
      where.source = source === "DIRECT" ? { in: ["DIRECT", "WEB"] } : source;
    }
    if (q) {
      where.OR = [
        { orderNumber: { contains: q } },
        { customerName: { contains: q } },
        { customerPhone: { contains: q } },
        { trackingNumber: { contains: q } },
      ];
    }

    const [rows, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: true,
          statusHistory: { orderBy: { createdAt: "desc" } },
          notes: { orderBy: { createdAt: "desc" } },
          transactions: { orderBy: { createdAt: "desc" } },
          refunds: true,
          shipments: true,
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders: rows.map(formatOrderDto),
      pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) {
    console.error("GET /api/orders error:", err);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}

export async function POST(req) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`order:${ip}`, 20, 60_000 * 5);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many checkout attempts. Please wait." }, { status: 429 });
  }

  try {
    const body = await req.json();
    const sessionUser = await getSessionUser();

    const customerName = sanitizeText(body.customerName, 120);
    const customerPhone = sanitizeText(body.phone || body.customerPhone, 30);
    const customerEmail = sanitizeText(body.email || body.customerEmail || sessionUser?.email, 150) || null;
    const division = sanitizeText(body.division, 80) || "Dhaka (ঢাকা)";
    const district = sanitizeText(body.district, 80) || "Dhaka (ঢাকা - City)";
    const address = sanitizeText(body.address, 500);
    const deliveryNotes = sanitizeText(body.deliveryNotes || body.notes, 500) || null;
    const paymentMethod = sanitizeText(body.paymentMethod, 80) || "Cash on Delivery";
    const couponCode = sanitizeText(body.couponCode, 40).toUpperCase() || null;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const rawSource = sanitizeText(body.orderSource || body.source || "", 24).toUpperCase();
    const utmSource = sanitizeText(body.utmSource || "", 80).toLowerCase();
    const utmCampaign = sanitizeText(body.utmCampaign || "", 120);
    const eventSourceUrl = sanitizeText(body.eventSourceUrl || "", 500).toLowerCase();
    const visitorSessionId = sanitizeText(body.visitorSessionId || "", 80);
    const deviceType = ["MOBILE", "DESKTOP", "TABLET"].includes(String(body.deviceType || "").toUpperCase())
      ? String(body.deviceType).toUpperCase()
      : "MOBILE";

    let orderSource = "DIRECT";
    if (["META", "TIKTOK", "GOOGLE", "WHATSAPP", "OTHER", "DIRECT"].includes(rawSource)) {
      orderSource = rawSource;
    }
    if (orderSource === "DIRECT") {
      if (utmSource.includes("meta") || utmSource.includes("fb") || utmSource.includes("ig") || eventSourceUrl.includes("utm_source=meta") || eventSourceUrl.includes("fbclid=")) {
        orderSource = "META";
      } else if (utmSource.includes("tiktok") || eventSourceUrl.includes("utm_source=tiktok") || eventSourceUrl.includes("ttclid=")) {
        orderSource = "TIKTOK";
      } else if (utmSource.includes("google") || eventSourceUrl.includes("utm_source=google") || eventSourceUrl.includes("gclid=")) {
        orderSource = "GOOGLE";
      } else if (utmSource.includes("whatsapp") || eventSourceUrl.includes("utm_source=whatsapp")) {
        orderSource = "WHATSAPP";
      }
    }

    if (!customerName || !customerPhone || !address || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Customer name, phone, delivery address, and at least one item are required." },
        { status: 400 }
      );
    }

    const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
    const orderPrefix = settings?.orderIdPrefix || "BB-";
    const taxPercent = Number(settings?.taxPercent || 0);
    const freeThreshold = Number(settings?.freeDeliveryThreshold || 1500);

    const createdOrder = await prisma.$transaction(async (tx) => {
      let subtotal = 0;
      let costOfGoods = 0;
      let totalWeightGrams = 0;
      const preparedItems = [];

      const defaultWh = await tx.warehouse.findFirst({ where: { isDefault: true } });

      for (const reqItem of rawItems) {
        const qty = Math.max(1, Math.floor(Number(reqItem.quantity || 1)));
        const prod = await tx.product.findUnique({
          where: { id: reqItem.productId || reqItem.id },
        });
        if (!prod || prod.deletedAt || prod.status !== "PUBLISHED") {
          throw new Error(`Product unavailable: ${reqItem.name || reqItem.id}`);
        }
        if (prod.stock < qty) {
          throw new Error(`Insufficient stock for "${prod.name}". Available: ${prod.stock}`);
        }

        let unitPrice = prod.price;
        let costPrice = prod.costPrice || 0;
        let variantLabel = null;
        let variantId = null;

        if (reqItem.variantId) {
          const variant = await tx.productVariant.findUnique({ where: { id: reqItem.variantId } });
          if (variant && variant.productId === prod.id) {
            variantId = variant.id;
            unitPrice = variant.priceOverride || prod.price;
            costPrice = variant.costOverride || prod.costPrice || 0;
            variantLabel = [variant.color, variant.size].filter(Boolean).join(" / ") || variant.attributeLabel;
            if (variant.stock < qty) {
              throw new Error(`Insufficient variant stock for ${prod.name}`);
            }
            await tx.productVariant.update({
              where: { id: variant.id },
              data: { stock: { decrement: qty } },
            });
          }
        } else if (reqItem.selectedVariant) {
          variantLabel = [reqItem.selectedVariant.color, reqItem.selectedVariant.size].filter(Boolean).join(" / ") || null;
        }

        const lineTotal = roundMoney(unitPrice * qty);
        subtotal += lineTotal;
        costOfGoods += roundMoney(costPrice * qty);
        totalWeightGrams += (prod.weightGrams || 500) * qty;

        const newStock = prod.stock - qty;
        await tx.product.update({
          where: { id: prod.id },
          data: {
            stock: newStock,
            inStock: newStock > 0,
            salesCount: { increment: qty },
          },
        });

        if (defaultWh) {
          await tx.warehouseStock.upsert({
            where: { warehouseId_productId: { warehouseId: defaultWh.id, productId: prod.id } },
            update: { quantity: { decrement: qty } },
            create: { warehouseId: defaultWh.id, productId: prod.id, quantity: Math.max(0, newStock) },
          });
        }

        preparedItems.push({
          productId: prod.id,
          variantId,
          productName: prod.name,
          productNameBn: prod.bengaliName,
          sku: prod.sku,
          variantLabel,
          image: prod.image,
          quantity: qty,
          unitPrice,
          costPrice,
          totalPrice: lineTotal,
        });
      }

      // Calculate shipping fee (respect Admin ShippingMethod config + Inside Dhaka / Suburb / Outside Dhaka & free threshold)
      const shippingMethods = await tx.shippingMethod.findMany({ where: { isEnabled: true } });
      const insideRule = shippingMethods.find((m) => m.code === "INSIDE_DHAKA");
      const suburbRule = shippingMethods.find((m) => m.code === "SUBURB_DHAKA");
      const outsideRule = shippingMethods.find((m) => m.code === "OUTSIDE_DHAKA");

      const isDhakaCity = district.includes("City") || district === "Dhaka (ঢাকা - City)";
      const isSuburb = district.includes("Suburbs") || district.includes("Gazipur") || district.includes("Narayanganj");
      let shippingFee = isDhakaCity
        ? (insideRule ? Number(insideRule.baseFee) : 60)
        : isSuburb
        ? (suburbRule ? Number(suburbRule.baseFee) : 100)
        : (outsideRule ? Number(outsideRule.baseFee) : 120);
      if (subtotal >= freeThreshold) shippingFee = 0;

      // Apply coupon if valid
      let discountAmount = 0;
      let validCouponCode = null;
      if (couponCode) {
        const coupon = await tx.coupon.findUnique({ where: { code: couponCode } });
        const now = new Date();
        if (
          coupon &&
          coupon.isActive &&
          (!coupon.expiresAt || coupon.expiresAt > now) &&
          (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) &&
          subtotal >= (coupon.minSpend || 0) &&
          (!coupon.customerId || coupon.customerId === sessionUser?.id)
        ) {
          validCouponCode = coupon.code;
          if (coupon.discountType === "FREE_SHIPPING") {
            shippingFee = 0;
          } else if (coupon.discountType === "FIXED") {
            discountAmount = roundMoney(Math.min(subtotal, coupon.discountVal));
          } else {
            discountAmount = roundMoney((subtotal * coupon.discountVal) / 100);
            if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
          }
          await tx.coupon.update({
            where: { id: coupon.id },
            data: { usedCount: { increment: 1 } },
          });
        }
      }

      const taxableAmount = Math.max(0, subtotal - discountAmount);
      const taxAmount = roundMoney((taxableAmount * taxPercent) / 100);
      const total = roundMoney(taxableAmount + taxAmount + shippingFee);
      const netProfit = roundMoney(taxableAmount - costOfGoods);

      const orderNumber = `${orderPrefix}${Math.floor(100000 + Math.random() * 900000)}`;
      const isCod = paymentMethod.toLowerCase().includes("cash") || paymentMethod.toUpperCase() === "COD";

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: sessionUser?.id || null,
          isGuest: !sessionUser,
          customerName,
          customerPhone,
          customerEmail,
          division,
          district,
          address,
          deliveryNotes,
          subtotal,
          discountAmount,
          taxAmount,
          shippingFee,
          costOfGoods,
          netProfit,
          total,
          couponCode: validCouponCode,
          paymentMethod,
          // Never mark paid without verification; non-COD stays PENDING_VERIFICATION until gateway callback/admin verifies
          paymentStatus: isCod ? "UNPAID" : "PENDING_VERIFICATION",
          status: "PENDING",
          source: orderSource,
          items: { create: preparedItems },
          statusHistory: {
            create: [
              {
                fromStatus: null,
                toStatus: "PENDING",
                note: `Order placed via checkout (${paymentMethod}) • Source: ${orderSource}${utmCampaign ? ` (${utmCampaign})` : ""}. Total weight ~${Math.round(totalWeightGrams)}g`,
                changedById: sessionUser?.id || null,
              },
            ],
          },
          transactions: {
            create: [
              {
                gatewayCode: isCod ? "COD" : paymentMethod.toUpperCase().replace(/\s+/g, "_").slice(0, 30),
                transactionRef: sanitizeText(body.transactionRef, 100) || null,
                amount: total,
                status: "PENDING",
                rawPayload: body.paymentPayload ? JSON.stringify(body.paymentPayload) : null,
              },
            ],
          },
        },
        include: {
          items: true,
          statusHistory: true,
          transactions: true,
        },
      });

      // Log stock movements with real referenceId
      for (const item of preparedItems) {
        const prodAfter = await tx.product.findUnique({ where: { id: item.productId }, select: { stock: true } });
        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            warehouseId: defaultWh?.id || null,
            type: "ORDER_DEDUCT",
            quantityDelta: -item.quantity,
            previousStock: (prodAfter?.stock || 0) + item.quantity,
            newStock: prodAfter?.stock || 0,
            referenceType: "Order",
            referenceId: order.orderNumber,
            reason: `Order ${order.orderNumber} checkout`,
            createdById: sessionUser?.id || null,
          },
        });
      }

      if (sessionUser?.id) {
        await tx.abandonedCart.updateMany({
          where: { userId: sessionUser.id, recovered: false },
          data: { recovered: true },
        });
      }

      return order;
    });

    void sendMetaCapiPurchase({
      settings,
      order: createdOrder,
      eventId: sanitizeText(body.eventId, 100) || createdOrder.orderNumber,
      eventSourceUrl: sanitizeText(body.eventSourceUrl, 500) || req.headers.get("referer") || undefined,
      clientIp: ip,
      userAgent: req.headers.get("user-agent") || undefined,
      fbp: sanitizeText(body.fbp, 120) || undefined,
      fbc: sanitizeText(body.fbc, 200) || undefined,
    });

    void sendTikTokCapiPurchase({
      settings,
      order: createdOrder,
      eventId: sanitizeText(body.eventId, 100) || createdOrder.orderNumber,
      eventSourceUrl: sanitizeText(body.eventSourceUrl, 500) || req.headers.get("referer") || undefined,
      clientIp: ip,
      userAgent: req.headers.get("user-agent") || undefined,
      ttp: sanitizeText(body.ttp, 200) || undefined,
    });

    // Update first-party real-time funnel stats (best-effort, non-blocking)
    void (async () => {
      try {
        const sid = visitorSessionId || `ord_${createdOrder.orderNumber}`;
        const firstItem = createdOrder.items?.[0];
        if (visitorSessionId) {
          await prisma.visitorSession.updateMany({
            where: { sessionId: visitorSessionId },
            data: { hasOrdered: true, lastSeenAt: new Date() },
          });
        }
        await prisma.analyticsEvent.create({
          data: {
            sessionId: sid,
            eventType: "PURCHASE",
            source: orderSource,
            path: "/checkout",
            productId: firstItem?.productId || null,
            productName: firstItem?.productName ? `${createdOrder.orderNumber} • ${firstItem.productName}` : createdOrder.orderNumber,
            value: Number(createdOrder.total || 0),
            deviceType,
          },
        });
      } catch {}
    })();

    // Auto-book with Steadfast immediately on checkout if admin enabled ON_ORDER mode
    let responseOrder = createdOrder;
    try {
      const sfCfg = await prisma.courierPartnerConfig.findUnique({ where: { code: "STEADFAST" } });
      const sfMeta = parseCourierConfig(sfCfg?.configJson);
      if (sfCfg?.isEnabled && !sfCfg?.isSandbox && sfMeta.autoBookMode === "ON_ORDER") {
        const booked = await bookOrderWithCourier({
          orderIdOrNumber: createdOrder.id,
          courierCode: "STEADFAST",
          userId: null,
          targetStatus: "CONFIRMED",
          allowSandbox: false,
        });
        if (booked?.bookedLive) {
          const refreshed = await prisma.order.findUnique({
            where: { id: createdOrder.id },
            include: { items: true, statusHistory: true, transactions: true, shipments: true },
          });
          if (refreshed) responseOrder = refreshed;
        }
      }
    } catch (sfErr) {
      const msg = sfErr?.message || "Steadfast auto-booking failed.";
      console.warn("Steadfast ON_ORDER auto-book skipped/failed:", msg);
      void Promise.allSettled([
        prisma.orderNote.create({
          data: {
            orderId: createdOrder.id,
            authorName: "Steadfast Auto-Book",
            note: `Auto-book failed: ${msg}`,
            isInternal: true,
          },
        }),
        prisma.errorLog.create({
          data: {
            source: "STEADFAST_ON_ORDER",
            message: `${createdOrder.orderNumber}: ${msg}`,
          },
        }),
      ]);
    }

    return NextResponse.json({ order: formatOrderDto(responseOrder) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: err?.message || "Order placement failed." }, { status: 400 });
  }
}

// Bulk order status update
export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("orders.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const ids = Array.isArray(body.ids) ? body.ids : [];

    if (body.action === "bulk_delete") {
      if (ids.length === 0) {
        return NextResponse.json({ error: "Order IDs required." }, { status: 400 });
      }
      const result = await prisma.order.updateMany({
        where: { orderNumber: { in: ids }, deletedAt: null },
        data: { deletedAt: new Date() },
      });

      await logAdminActivity({
        userId: user.id,
        action: "BULK_DELETE_ORDER",
        entityType: "Order",
        details: { count: result.count, orderNumbers: ids },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ success: true, count: result.count });
    }

    const status = sanitizeText(body.status, 40).toUpperCase();
    if (ids.length === 0 || !status) {
      return NextResponse.json({ error: "Order IDs and target status required." }, { status: 400 });
    }

    const updatedOrders = await prisma.$transaction(async (tx) => {
      const orders = await tx.order.findMany({ where: { orderNumber: { in: ids } } });
      const changed = [];
      for (const ord of orders) {
        if (ord.status === status) continue;
        await tx.order.update({ where: { id: ord.id }, data: { status } });
        await tx.orderStatusHistory.create({
          data: {
            orderId: ord.id,
            fromStatus: ord.status,
            toStatus: status,
            note: "Bulk admin status update",
            changedById: user.id,
          },
        });
        changed.push(ord);
      }
      return changed;
    });

    let bookedCount = 0;
    const warnings = [];
    if (status === "CONFIRMED" && updatedOrders.length > 0) {
      const sfCfg = await prisma.courierPartnerConfig.findUnique({ where: { code: "STEADFAST" } });
      const sfMeta = parseCourierConfig(sfCfg?.configJson);
      if (sfCfg?.isEnabled && !sfCfg?.isSandbox && sfMeta.autoBookMode === "ON_CONFIRM") {
        for (const ord of updatedOrders) {
          if (ord.trackingNumber) continue;
          try {
            const booked = await bookOrderWithCourier({
              orderIdOrNumber: ord.id,
              courierCode: "STEADFAST",
              userId: user.id,
              targetStatus: "CONFIRMED",
              allowSandbox: false,
            });
            if (booked?.bookedLive) bookedCount += 1;
          } catch (sfErr) {
            warnings.push(`${ord.orderNumber}: ${sfErr?.message || "Failed"}`);
          }
        }
      }
    }

    await logAdminActivity({
      userId: user.id,
      action: "BULK_ORDER_STATUS",
      entityType: "Order",
      details: { count: ids.length, status, bookedCount },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, bookedCount, warnings });
  } catch (err) {
    console.error("PATCH /api/orders error:", err);
    return NextResponse.json({ error: "Bulk order update failed." }, { status: 500 });
  }
}
