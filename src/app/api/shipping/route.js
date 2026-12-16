import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";
import { bookOrderWithCourier, parseCourierConfig, testSteadfastConnection } from "@/lib/server/courierBooking";

function maskCourierForAdmin(c) {
  const cfg = parseCourierConfig(c.configJson);
  const apiKey = String(cfg.apiKey || "");
  return {
    id: c.id,
    code: c.code,
    name: c.name,
    nameBn: c.nameBn,
    tagline: c.tagline,
    hotline: c.hotline,
    isEnabled: c.isEnabled,
    isSandbox: c.isSandbox,
    configMeta: {
      hasApiKey: Boolean(apiKey),
      hasSecretKey: Boolean(cfg.secretKey),
      apiKeyPreview: apiKey ? `${apiKey.slice(0, 4)}••••${apiKey.slice(-4)}` : "",
      autoBookMode: cfg.autoBookMode || "OFF", // OFF | ON_CONFIRM | ON_ORDER
      defaultNote: cfg.defaultNote || "",
    },
  };
}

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
      return NextResponse.json({
        methods,
        couriers: couriers.map(maskCourierForAdmin),
        shipments,
      });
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

    if (action === "save_courier_config") {
      const code = sanitizeText(body.code || "STEADFAST", 30).toUpperCase();
      const existing = await prisma.courierPartnerConfig.findUnique({ where: { code } });
      const prevCfg = parseCourierConfig(existing?.configJson);

      const nextApiKey = sanitizeText(body.apiKey || "", 200);
      const nextSecretKey = sanitizeText(body.secretKey || "", 200);
      const autoBookMode = ["OFF", "ON_CONFIRM", "ON_ORDER"].includes(String(body.autoBookMode || "").toUpperCase())
        ? String(body.autoBookMode).toUpperCase()
        : prevCfg.autoBookMode || "OFF";

      const mergedCfg = {
        ...prevCfg,
        ...(nextApiKey ? { apiKey: nextApiKey } : {}),
        ...(nextSecretKey ? { secretKey: nextSecretKey } : {}),
        autoBookMode,
        defaultNote: sanitizeText(body.defaultNote ?? prevCfg.defaultNote ?? "", 200),
      };

      const isSandbox = body.isSandbox !== undefined ? Boolean(body.isSandbox) : existing?.isSandbox ?? true;
      const isEnabled = body.isEnabled !== undefined ? Boolean(body.isEnabled) : existing?.isEnabled ?? true;

      if (!isSandbox && (!mergedCfg.apiKey || !mergedCfg.secretKey)) {
        return NextResponse.json(
          { error: "API Key and Secret Key are required to enable Live mode." },
          { status: 400 }
        );
      }

      const courier = await prisma.courierPartnerConfig.upsert({
        where: { code },
        update: {
          isEnabled,
          isSandbox,
          configJson: JSON.stringify(mergedCfg),
        },
        create: {
          code,
          name: code === "STEADFAST" ? "Steadfast Courier" : code,
          nameBn: code === "STEADFAST" ? "স্টেডফাস্ট কুরিয়ার" : code,
          tagline: "Automated nationwide parcel delivery",
          isEnabled,
          isSandbox,
          configJson: JSON.stringify(mergedCfg),
        },
      });

      await logAdminActivity({
        userId: user.id,
        action: "SAVE_COURIER_CONFIG",
        entityType: "CourierPartnerConfig",
        entityId: code,
        details: { isSandbox, isEnabled, autoBookMode },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ courier: maskCourierForAdmin(courier) });
    }

    if (action === "test_steadfast") {
      const existing = await prisma.courierPartnerConfig.findUnique({ where: { code: "STEADFAST" } });
      const prevCfg = parseCourierConfig(existing?.configJson);
      const apiKey = sanitizeText(body.apiKey || "", 200) || prevCfg.apiKey || "";
      const secretKey = sanitizeText(body.secretKey || "", 200) || prevCfg.secretKey || "";
      const result = await testSteadfastConnection({ apiKey, secretKey });
      return NextResponse.json({ success: true, ...result });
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
      return NextResponse.json({ courier: maskCourierForAdmin(courier) });
    }

    // Book Courier Parcel (Pathao / Steadfast / RedX / Paperfly / Sundarban)
    if (action === "book_courier") {
      const orderIdOrNumber = body.orderNumber || body.orderId;
      if (!orderIdOrNumber) {
        return NextResponse.json({ error: "Order ID is required." }, { status: 400 });
      }
      const courierCode = sanitizeText(body.courierCode || "STEADFAST", 30).toUpperCase();
      const result = await bookOrderWithCourier({
        orderIdOrNumber,
        courierCode,
        userId: user.id,
        targetStatus: "SHIPPED",
        manualTrackingNumber: body.trackingNumber || "",
        allowSandbox: true,
      });

      await logAdminActivity({
        userId: user.id,
        action: "BOOK_COURIER",
        entityType: "Shipment",
        entityId: result.trackingNumber,
        details: { orderNumber: orderIdOrNumber, courier: result.courierName, live: Boolean(result.bookedLive) },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({
        shipment: result.shipment,
        bookedLive: Boolean(result.bookedLive),
        alreadyBooked: Boolean(result.alreadyBooked),
        trackingNumber: result.trackingNumber,
        consignmentId: result.consignmentId,
      });
    }

    return NextResponse.json({ error: "Invalid shipping action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/shipping error:", err);
    return NextResponse.json({ error: err?.message || "Shipping action failed." }, { status: 500 });
  }
}
