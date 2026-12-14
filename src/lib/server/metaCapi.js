import crypto from "crypto";

function sha256Lower(val) {
  const clean = String(val || "").trim().toLowerCase();
  if (!clean) return undefined;
  return crypto.createHash("sha256").update(clean).digest("hex");
}

function normalizeBdPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  return `880${digits}`;
}

function parseTags(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

/**
 * Dispatches a server-side Purchase event to Meta Conversions API (CAPI)
 * using the same eventId as browser Pixel for deduplication.
 * Runs best-effort and never throws so checkout is never blocked.
 */
export async function sendMetaCapiPurchase({
  settings,
  order,
  eventId,
  eventSourceUrl,
  clientIp,
  userAgent,
  fbp,
  fbc,
}) {
  try {
    const tags = parseTags(settings?.marketingTagsJson);
    const pixelId = String(tags.metaPixelId || "").trim();
    const accessToken = String(tags.metaCapiToken || "").trim();
    const testEventCode = String(tags.metaTestEventCode || "").trim();
    if (!pixelId || !accessToken || !order) return false;

    const nameParts = String(order.customerName || "").trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.length > 1 ? nameParts.slice(1).join(" ") : "";
    const normPhone = normalizeBdPhone(order.customerPhone);

    const userData = {
      ...(normPhone ? { ph: [sha256Lower(normPhone)] } : {}),
      ...(order.customerEmail ? { em: [sha256Lower(order.customerEmail)] } : {}),
      ...(firstName ? { fn: [sha256Lower(firstName)] } : {}),
      ...(lastName ? { ln: [sha256Lower(lastName)] } : {}),
      ...(order.district ? { ct: [sha256Lower(order.district)] } : {}),
      country: [sha256Lower("bd")],
      ...(clientIp ? { client_ip_address: clientIp } : {}),
      ...(userAgent ? { client_user_agent: userAgent } : {}),
      ...(fbp ? { fbp } : {}),
      ...(fbc ? { fbc } : {}),
    };

    const items = Array.isArray(order.items) ? order.items : [];
    const payload = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId || order.orderNumber,
          action_source: "website",
          ...(eventSourceUrl ? { event_source_url: eventSourceUrl } : {}),
          user_data: userData,
          custom_data: {
            currency: "BDT",
            value: Number(order.total || 0),
            order_id: order.orderNumber,
            content_type: "product",
            content_ids: items.map((i) => i.productId).filter(Boolean),
            num_items: items.reduce((s, i) => s + Number(i.quantity || 1), 0),
            contents: items.map((i) => ({
              id: i.productId || i.sku,
              quantity: Number(i.quantity || 1),
              item_price: Number(i.unitPrice || 0),
            })),
          },
        },
      ],
      ...(testEventCode ? { test_event_code: testEventCode } : {}),
    };

    const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("Meta CAPI error:", res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Meta CAPI dispatch warning:", err?.message || err);
    return false;
  }
}

/**
 * Dispatches a server-side CompletePayment event to TikTok Events API v1.3
 * using the same eventId as browser TikTok Pixel for deduplication.
 */
export async function sendTikTokCapiPurchase({
  settings,
  order,
  eventId,
  eventSourceUrl,
  clientIp,
  userAgent,
  ttp,
}) {
  try {
    const tags = parseTags(settings?.marketingTagsJson);
    const pixelCode = String(tags.tiktokPixelId || "").trim();
    const accessToken = String(tags.tiktokAccessToken || "").trim();
    const testEventCode = String(tags.tiktokTestEventCode || "").trim();
    if (!pixelCode || !accessToken || !order) return false;

    const normPhone = normalizeBdPhone(order.customerPhone);
    const phoneHash = normPhone ? sha256Lower(`+${normPhone}`) : undefined;
    const emailHash = order.customerEmail ? sha256Lower(order.customerEmail) : undefined;
    const items = Array.isArray(order.items) ? order.items : [];

    const payload = {
      event_source: "web",
      event_source_id: pixelCode,
      ...(testEventCode ? { test_event_code: testEventCode } : {}),
      data: [
        {
          event: "CompletePayment",
          event_time: Math.floor(Date.now() / 1000),
          event_id: eventId || order.orderNumber,
          user: {
            ...(phoneHash ? { phone: phoneHash } : {}),
            ...(emailHash ? { email: emailHash } : {}),
            ...(clientIp ? { ip: clientIp } : {}),
            ...(userAgent ? { user_agent: userAgent } : {}),
            ...(ttp ? { ttp } : {}),
          },
          ...(eventSourceUrl ? { page: { url: eventSourceUrl } } : {}),
          properties: {
            currency: "BDT",
            value: Number(order.total || 0),
            order_id: order.orderNumber,
            content_type: "product",
            contents: items.map((i) => ({
              content_id: String(i.productId || i.sku || ""),
              content_name: i.productName || undefined,
              quantity: Number(i.quantity || 1),
              price: Number(i.unitPrice || 0),
            })),
          },
        },
      ],
    };

    const res = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": accessToken,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("TikTok Events API error:", res.status, errText);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("TikTok Events API dispatch warning:", err?.message || err);
    return false;
  }
}
