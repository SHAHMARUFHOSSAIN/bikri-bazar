import prisma from "./prisma";
import { sanitizeText } from "./security";

export function parseCourierConfig(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

const BN_DIGIT_MAP = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };

export function normalizeBdPhone11(phone) {
  const ascii = String(phone || "").replace(/[০-৯]/g, (d) => BN_DIGIT_MAP[d] ?? d);
  const digits = ascii.replace(/\D/g, "");
  if (digits.startsWith("8801") && digits.length === 13) return `0${digits.slice(3)}`;
  if (digits.startsWith("1") && digits.length === 10) return `0${digits}`;
  return digits;
}

export async function testSteadfastConnection({ apiKey, secretKey }) {
  if (!apiKey || !secretKey) {
    throw new Error("Both Api-Key and Secret-Key are required.");
  }
  const res = await fetch("https://portal.packzy.com/api/v1/get_balance", {
    method: "GET",
    headers: {
      "Api-Key": String(apiKey).trim(),
      "Secret-Key": String(secretKey).trim(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
  });
  const raw = await res.text();
  let data = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = {};
  }
  if (!res.ok || (data?.status && Number(data.status) !== 200)) {
    throw new Error(data?.message || raw.slice(0, 180) || `Steadfast HTTP ${res.status}`);
  }
  return {
    status: Number(data?.status || 200),
    currentBalance: Number(data?.current_balance ?? 0),
  };
}

async function createSteadfastConsignment({ order, apiKey, secretKey, defaultNote = "" }) {
  const recipientPhone = normalizeBdPhone11(order.customerPhone);
  if (!/^01[3-9]\d{8}$/.test(recipientPhone)) {
    throw new Error(
      `Steadfast requires a valid 11-digit BD phone number (got "${order.customerPhone}").`
    );
  }

  const addressParts = [order.address, order.district, order.division]
    .map((x) => sanitizeText(x || "", 160))
    .filter(Boolean);
  const fullAddress = sanitizeText(addressParts.join(", "), 245) || "Dhaka, Bangladesh";

  const itemsList = Array.isArray(order.items) ? order.items : [];
  const itemDescription = itemsList
    .map((it) => `${it.productName}${it.variantLabel ? ` (${it.variantLabel})` : ""} x${it.quantity}`)
    .join(", ")
    .slice(0, 200);
  const totalLot = itemsList.reduce((sum, it) => sum + Math.max(1, Number(it.quantity || 1)), 0) || 1;

  const codAmount = order.paymentStatus === "PAID" ? 0 : Math.max(0, Math.round(Number(order.total || 0)));
  const noteParts = [order.deliveryNotes, defaultNote].filter(Boolean).join(" | ");

  const payload = {
    invoice: sanitizeText(order.orderNumber, 50),
    recipient_name: sanitizeText(order.customerName, 95) || "Customer",
    recipient_phone: recipientPhone,
    recipient_address: fullAddress,
    cod_amount: codAmount,
    ...(noteParts ? { note: sanitizeText(noteParts, 200) } : {}),
    ...(itemDescription ? { item_description: itemDescription } : {}),
    total_lot: totalLot,
    delivery_type: 0,
  };

  const res = await fetch("https://portal.packzy.com/api/v1/create_order", {
    method: "POST",
    headers: {
      "Api-Key": String(apiKey).trim(),
      "Secret-Key": String(secretKey).trim(),
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const raw = await res.text();
  let data = {};
  try {
    data = JSON.parse(raw);
  } catch {
    data = {};
  }

  if (!res.ok || (data?.status && Number(data.status) !== 200 && !data?.consignment)) {
    const errMsg =
      data?.message ||
      (data?.errors ? JSON.stringify(data.errors) : null) ||
      raw.slice(0, 180) ||
      `Steadfast HTTP ${res.status}`;
    throw new Error(`Steadfast API error: ${errMsg}`);
  }

  const consignment = data?.consignment;
  if (!consignment?.consignment_id && !consignment?.tracking_code) {
    throw new Error("Steadfast response missing consignment_id / tracking_code.");
  }

  return {
    consignmentId: String(consignment.consignment_id || ""),
    trackingNumber: String(consignment.tracking_code || consignment.consignment_id),
    rawStatus: consignment.status || "in_review",
  };
}

export async function bookOrderWithCourier({
  orderIdOrNumber,
  courierCode = "STEADFAST",
  userId = null,
  targetStatus = "SHIPPED",
  manualTrackingNumber = "",
  allowSandbox = true,
}) {
  const order = await prisma.order.findFirst({
    where: {
      deletedAt: null,
      OR: [{ id: orderIdOrNumber }, { orderNumber: orderIdOrNumber }],
    },
    include: { items: true, shipments: true },
  });

  if (!order) {
    throw new Error("Order not found.");
  }

  if (order.trackingNumber || (order.shipments && order.shipments.length > 0)) {
    return {
      alreadyBooked: true,
      shipment: order.shipments?.[0] || null,
      trackingNumber: order.trackingNumber || order.shipments?.[0]?.trackingNumber || "",
      consignmentId: order.consignmentId || order.shipments?.[0]?.consignmentId || "",
      courierName: order.courierPartner || courierCode,
    };
  }

  const normalizedCode = sanitizeText(courierCode || "STEADFAST", 30).toUpperCase();
  const courierCfg = await prisma.courierPartnerConfig.findUnique({ where: { code: normalizedCode } });
  const courierName = courierCfg?.name || normalizedCode;
  const parsedCfg = parseCourierConfig(courierCfg?.configJson);

  let trackingNumber = sanitizeText(manualTrackingNumber, 60);
  let consignmentId = "";
  let bookedLive = false;

  if (
    normalizedCode === "STEADFAST" &&
    courierCfg &&
    !courierCfg.isSandbox &&
    parsedCfg.apiKey &&
    parsedCfg.secretKey
  ) {
    const sf = await createSteadfastConsignment({
      order,
      apiKey: parsedCfg.apiKey,
      secretKey: parsedCfg.secretKey,
      defaultNote: parsedCfg.defaultNote || "",
    });
    trackingNumber = sf.trackingNumber;
    consignmentId = sf.consignmentId;
    bookedLive = true;
  } else {
    if (!allowSandbox) {
      return { skipped: true, reason: "Live Steadfast credentials or Live mode not enabled." };
    }
    const prefix = normalizedCode.slice(0, 3);
    trackingNumber = trackingNumber || `${prefix}-${Math.floor(100000 + Math.random() * 900000)}`;
    consignmentId = `CN-${Date.now().toString().slice(-6)}`;
  }

  const nextOrderStatus = targetStatus || order.status;

  const shipment = await prisma.$transaction(async (tx) => {
    const shp = await tx.shipment.create({
      data: {
        orderId: order.id,
        courierCode: normalizedCode,
        courierName,
        trackingNumber,
        consignmentId,
        deliveryCharge: order.shippingFee || 60,
        codAmount: order.paymentStatus === "PAID" ? 0 : order.total,
        status: "BOOKED",
        shippedAt: new Date(),
        historyJson: JSON.stringify([
          {
            status: "BOOKED",
            timestamp: new Date().toISOString(),
            note: bookedLive
              ? `Live parcel booked with ${courierName} (Consignment: ${consignmentId})`
              : `Sandbox consignment created with ${courierName}`,
          },
        ]),
      },
    });

    await tx.order.update({
      where: { id: order.id },
      data: {
        courierPartner: courierName,
        trackingNumber,
        consignmentId,
        status: nextOrderStatus,
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: nextOrderStatus,
        note: `${bookedLive ? "Auto/Live booked" : "Booked"} via ${courierName} (Tracking: ${trackingNumber}, CID: ${consignmentId})`,
        changedById: userId || null,
      },
    });

    return shp;
  });

  return {
    alreadyBooked: false,
    bookedLive,
    shipment,
    trackingNumber,
    consignmentId,
    courierName,
  };
}
