import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const scope = searchParams.get("scope") || "public";

    const [methods, couriers] = await Promise.all([
      prisma.shippingMethod.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.courierPartnerConfig.findMany({ orderBy: { code: "asc" } }),
    ]);

    if (scope === "admin") {
      const { errorResponse } = await requireStaffPermission("shipping.manage");
      if (errorResponse) return errorResponse;

      const shipments = await prisma.shipment.findMany({
        include: { order: { select: { orderNumber: true, customerName: true, district: true, total: true } } },
        orderBy: { createdAt: "desc" },
        take: 60,
      });
      return NextResponse.json({ methods, couriers, shipments });
    }

    return NextResponse.json({
      methods: methods.filter((m) => m.isEnabled),
      couriers: couriers.filter((c) => c.isEnabled).map(({ configJson, ...rest }) => rest),
    });
  } catch (err) {
    console.error("GET /api/shipping error:", err);
    return NextResponse.json({ error: "Failed to load shipping data." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("shipping.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const { action } = body;

    if (action === "upsert_method") {
      const code = sanitizeText(body.code, 40).toUpperCase() || `RATE-${Date.now()}`;
      const method = await prisma.shippingMethod.upsert({
        where: { code },
        update: {
          name: sanitizeText(body.name, 100),
          nameBn: sanitizeText(body.nameBn, 100),
          type: sanitizeText(body.type, 40) || "AREA_BASED",
          baseFee: Number(body.baseFee || 0),
          perKgFee: Number(body.perKgFee || 0),
          minFreeAmount: body.minFreeAmount ? Number(body.minFreeAmount) : null,
          estimatedDays: sanitizeText(body.estimatedDays, 50) || "24-48 Hours",
          isEnabled: body.isEnabled !== false,
        },
        create: {
          code,
          name: sanitizeText(body.name, 100),
          nameBn: sanitizeText(body.nameBn || body.name, 100),
          type: sanitizeText(body.type, 40) || "AREA_BASED",
          baseFee: Number(body.baseFee || 60),
          perKgFee: Number(body.perKgFee || 0),
          minFreeAmount: body.minFreeAmount ? Number(body.minFreeAmount) : null,
          estimatedDays: sanitizeText(body.estimatedDays, 50) || "24-48 Hours",
          isEnabled: body.isEnabled !== false,
        },
      });
      return NextResponse.json({ method });
    }

    if (action === "update_courier" && body.id) {
      const courier = await prisma.courierPartnerConfig.update({
        where: { id: body.id },
        data: {
          isEnabled: body.isEnabled !== undefined ? Boolean(body.isEnabled) : undefined,
          isSandbox: body.isSandbox !== undefined ? Boolean(body.isSandbox) : undefined,
          configJson: body.configJson !== undefined ? (typeof body.configJson === "string" ? body.configJson : JSON.stringify(body.configJson)) : undefined,
        },
      });
      return NextResponse.json({ courier });
    }

    // Book Courier Parcel (Pathao / Steadfast / RedX / Paperfly / Sundarban)
    if (action === "book_courier") {
      const order = await prisma.order.findFirst({
        where: { OR: [{ id: body.orderId }, { orderNumber: body.orderNumber || body.orderId }] },
      });
      if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

      const courierCode = sanitizeText(body.courierCode || "PATHAO", 30).toUpperCase();
      const courierCfg = await prisma.courierPartnerConfig.findUnique({ where: { code: courierCode } });
      const courierName = courierCfg?.name || sanitizeText(body.courierName, 80) || courierCode;

      const prefix = courierCode.slice(0, 3);
      const trackingNumber = sanitizeText(body.trackingNumber, 60) || `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
      const consignmentId = `CN-${Date.now().toString().slice(-6)}`;

      const shipment = await prisma.$transaction(async (tx) => {
        const shp = await tx.shipment.create({
          data: {
            orderId: order.id,
            courierCode,
            courierName,
            trackingNumber,
            consignmentId,
            deliveryCharge: order.shippingFee || 60,
            codAmount: order.paymentStatus === "PAID" ? 0 : order.total,
            status: "BOOKED",
            shippedAt: new Date(),
            historyJson: JSON.stringify([
              { status: "BOOKED", timestamp: new Date().toISOString(), note: `Consignment created with ${courierName}` },
            ]),
          },
        });

        await tx.order.update({
          where: { id: order.id },
          data: {
            courierPartner: courierName,
            trackingNumber,
            consignmentId,
            status: "SHIPPED",
          },
        });

        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: "SHIPPED",
            note: `Dispatched via ${courierName} (Tracking: ${trackingNumber})`,
            changedById: user.id,
          },
        });

        return shp;
      });

      await logAdminActivity({
        userId: user.id,
        action: "BOOK_COURIER",
        entityType: "Shipment",
        entityId: trackingNumber,
        details: { orderNumber: order.orderNumber, courier: courierName },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ shipment });
    }

    return NextResponse.json({ error: "Invalid shipping action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/shipping error:", err);
    return NextResponse.json({ error: "Shipping action failed." }, { status: 500 });
  }
}
