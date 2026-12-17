import prisma from "./prisma";
import { sanitizeText } from "./security";
import { normalizeBdPhone11 } from "./courierBooking";
import { roundMoney } from "./formatters";

const BN_DIGIT_MAP = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

export function extractBdPhoneFromText(text) {
  const ascii = String(text || "").replace(/[০-৯]/g, (d) => BN_DIGIT_MAP[d] ?? d);
  const compact = ascii.replace(/[\s\-().]+/g, "");
  const match = compact.match(/(?:\+?88)?(01[3-9]\d{8})/);
  return match ? match[1] : null;
}

async function fetchMessengerProfile({ senderId, pageAccessToken }) {
  if (!senderId || !pageAccessToken) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2000);
  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(senderId)}?fields=first_name,last_name,profile_pic&access_token=${encodeURIComponent(pageAccessToken)}`,
      { signal: controller.signal }
    );
    if (!res.ok) return null;
    const json = await res.json().catch(() => null);
    if (!json) return null;
    const fullName = [json.first_name, json.last_name].filter(Boolean).join(" ").trim();
    return {
      name: fullName || null,
      avatar: typeof json.profile_pic === "string" ? json.profile_pic : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function recordIncomingChat({
  channel,
  externalId,
  senderName,
  senderAvatar,
  source = "DIRECT",
  text,
  externalMsgId = null,
  fbPageAccessToken = "",
}) {
  const cleanChannel = String(channel || "WEB").toUpperCase().slice(0, 24);
  const cleanExternalId = sanitizeText(String(externalId || ""), 120);
  const cleanText = sanitizeText(String(text || ""), 3000);
  if (!cleanExternalId || !cleanText) return { thread: null, shouldAutoReply: true };

  const detectedPhone =
    extractBdPhoneFromText(cleanText) ||
    (cleanChannel === "WHATSAPP" ? normalizeBdPhone11(cleanExternalId) : null);

  let resolvedName = sanitizeText(senderName || "", 150) || null;
  let resolvedAvatar = senderAvatar ? sanitizeText(senderAvatar, 500) : null;

  const existing = await prisma.chatThread.findUnique({
    where: { channel_externalId: { channel: cleanChannel, externalId: cleanExternalId } },
  });

  if (cleanChannel === "MESSENGER" && fbPageAccessToken && (!existing?.customerName || existing.customerName.startsWith("FB User"))) {
    const profile = await fetchMessengerProfile({
      senderId: cleanExternalId,
      pageAccessToken: fbPageAccessToken,
    });
    if (profile?.name) resolvedName = profile.name;
    if (profile?.avatar) resolvedAvatar = profile.avatar;
  }

  const defaultName =
    cleanChannel === "MESSENGER"
      ? `FB User ${cleanExternalId.slice(-6)}`
      : cleanChannel === "WHATSAPP"
        ? detectedPhone || cleanExternalId
        : `Web Visitor ${cleanExternalId.slice(-6)}`;

  const thread = await prisma.chatThread.upsert({
    where: { channel_externalId: { channel: cleanChannel, externalId: cleanExternalId } },
    update: {
      ...(resolvedName ? { customerName: resolvedName } : {}),
      ...(resolvedAvatar ? { customerAvatar: resolvedAvatar } : {}),
      ...(detectedPhone && !existing?.customerPhone ? { customerPhone: detectedPhone } : {}),
      lastMessage: cleanText.slice(0, 500),
      lastMessageAt: new Date(),
      unreadCount: { increment: 1 },
    },
    create: {
      channel: cleanChannel,
      externalId: cleanExternalId,
      customerName: resolvedName || defaultName,
      customerPhone: detectedPhone || null,
      customerAvatar: resolvedAvatar,
      source: String(source || (cleanChannel === "MESSENGER" ? "META" : cleanChannel === "WHATSAPP" ? "WHATSAPP" : "DIRECT")).slice(0, 32),
      lastMessage: cleanText.slice(0, 500),
      lastMessageAt: new Date(),
      unreadCount: 1,
    },
  });

  await prisma.chatMessage.create({
    data: {
      threadId: thread.id,
      senderType: "CUSTOMER",
      senderName: thread.customerName || defaultName,
      body: cleanText,
      externalMsgId: externalMsgId ? String(externalMsgId).slice(0, 175) : null,
      deliveryStatus: "RECEIVED",
    },
  });

  return { thread, shouldAutoReply: !thread.aiPaused };
}

export async function recordOutgoingChat({
  threadId,
  senderType = "AI",
  senderName = "AI Sales Agent",
  text,
  externalMsgId = null,
  deliveryStatus = "SENT",
}) {
  if (!threadId || !text) return null;
  const cleanBody = sanitizeText(String(text), 4000);
  const msg = await prisma.chatMessage.create({
    data: {
      threadId,
      senderType,
      senderName: sanitizeText(senderName || senderType, 120),
      body: cleanBody,
      externalMsgId: externalMsgId ? String(externalMsgId).slice(0, 175) : null,
      deliveryStatus,
    },
  });

  await prisma.chatThread.update({
    where: { id: threadId },
    data: {
      lastMessage: cleanBody.slice(0, 500),
      lastMessageAt: new Date(),
      ...(senderType === "STAFF" ? { unreadCount: 0 } : {}),
    },
  });

  return msg;
}

export async function getThreadHistoryForAi(threadId, limit = 8) {
  if (!threadId) return [];
  const rows = await prisma.chatMessage.findMany({
    where: { threadId },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: { senderType: true, body: true },
  });
  return rows.reverse().map((r) => ({
    role: r.senderType === "CUSTOMER" ? "user" : "assistant",
    content: r.body,
  }));
}

async function postToMetaMessenger({ pageAccessToken, payload }) {
  if (!pageAccessToken) {
    return { ok: false, error: "Facebook Page Access Token is not configured in Marketing & Pixels." };
  }
  const res = await fetch(
    `https://graph.facebook.com/v21.0/me/messages?access_token=${encodeURIComponent(pageAccessToken)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || `Messenger HTTP ${res.status}`;
    void prisma.errorLog
      .create({ data: { source: "META_MESSENGER_SEND", message: sanitizeText(msg, 500) } })
      .catch(() => {});
    return { ok: false, error: msg };
  }
  return { ok: true, externalMsgId: json?.message_id || null };
}

async function postToMetaWhatsApp({ phoneNumberId, accessToken, payload }) {
  if (!phoneNumberId || !accessToken) {
    return { ok: false, error: "WhatsApp Cloud API Phone Number ID or Token is not configured." };
  }
  const res = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    }
  );
  const json = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = json?.error?.message || `WhatsApp HTTP ${res.status}`;
    void prisma.errorLog
      .create({ data: { source: "META_WHATSAPP_SEND", message: sanitizeText(msg, 500) } })
      .catch(() => {});
    return { ok: false, error: msg };
  }
  return { ok: true, externalMsgId: json?.messages?.[0]?.id || null };
}

export async function sendMetaOutgoingMessage({ channel, externalId, text, aiConfig }) {
  const cleanChannel = String(channel || "").toUpperCase();
  const cleanText = String(text || "").trim();
  if (!cleanText) return { ok: false, error: "Empty reply message." };

  if (cleanChannel === "MESSENGER") {
    return postToMetaMessenger({
      pageAccessToken: aiConfig?.fbPageAccessToken,
      payload: {
        recipient: { id: externalId },
        messaging_type: "RESPONSE",
        message: { text: cleanText.slice(0, 1900) },
      },
    });
  }

  if (cleanChannel === "WHATSAPP") {
    return postToMetaWhatsApp({
      phoneNumberId: aiConfig?.waPhoneNumberId,
      accessToken: aiConfig?.waAccessToken,
      payload: {
        messaging_product: "whatsapp",
        to: externalId,
        type: "text",
        text: { body: cleanText.slice(0, 4000) },
      },
    });
  }

  return { ok: true, externalMsgId: null };
}

export async function sendMetaProductMedia({
  channel,
  externalId,
  productMedia,
  includeAllPhotos = false,
  includeVideo = true,
  aiConfig,
}) {
  if (!productMedia) return { imageSent: false, videoSent: false, imagesSentCount: 0, videosSentCount: 0 };
  const cleanChannel = String(channel || "").toUpperCase();
  const title = productMedia.bengaliName || productMedia.name || "Product";
  const caption = `${title} — ৳${productMedia.price}\nঅর্ডার করতে ক্লিক করুন: ${productMedia.productUrl}`;

  const allImages = Array.isArray(productMedia.images) && productMedia.images.length > 0
    ? productMedia.images
    : productMedia.image
      ? [productMedia.image]
      : [];
  const photosToSend = allImages.slice(0, includeAllPhotos ? 4 : 1);

  const allVideos = Array.isArray(productMedia.videos) && productMedia.videos.length > 0
    ? productMedia.videos
    : productMedia.videoUrl
      ? [{ url: productMedia.videoUrl, isDirectVideoFile: productMedia.isDirectVideoFile }]
      : [];
  const videosToSend = includeVideo ? allVideos.slice(0, 2) : [];

  let imagesSentCount = 0;
  let videosSentCount = 0;
  let lastError = null;

  if (cleanChannel === "MESSENGER") {
    for (const imgUrl of photosToSend) {
      const r = await postToMetaMessenger({
        pageAccessToken: aiConfig?.fbPageAccessToken,
        payload: {
          recipient: { id: externalId },
          messaging_type: "RESPONSE",
          message: {
            attachment: {
              type: "image",
              payload: { url: imgUrl, is_reusable: true },
            },
          },
        },
      });
      if (r.ok) imagesSentCount += 1;
      else lastError = r.error;
    }
    for (const vid of videosToSend) {
      const r = await postToMetaMessenger({
        pageAccessToken: aiConfig?.fbPageAccessToken,
        payload: vid.isDirectVideoFile
          ? {
              recipient: { id: externalId },
              messaging_type: "RESPONSE",
              message: {
                attachment: {
                  type: "video",
                  payload: { url: vid.url, is_reusable: true },
                },
              },
            }
          : {
              recipient: { id: externalId },
              messaging_type: "RESPONSE",
              message: { text: `প্রোডাক্টটির ভিডিও এখানে দেখুন: ${vid.url}` },
            },
      });
      if (r.ok) videosSentCount += 1;
      else lastError = r.error;
    }
    return {
      imageSent: imagesSentCount > 0,
      videoSent: videosSentCount > 0,
      imagesSentCount,
      videosSentCount,
      error: lastError,
    };
  }

  if (cleanChannel === "WHATSAPP") {
    for (let i = 0; i < photosToSend.length; i += 1) {
      const r = await postToMetaWhatsApp({
        phoneNumberId: aiConfig?.waPhoneNumberId,
        accessToken: aiConfig?.waAccessToken,
        payload: {
          messaging_product: "whatsapp",
          to: externalId,
          type: "image",
          image: { link: photosToSend[i], ...(i === 0 ? { caption } : {}) },
        },
      });
      if (r.ok) imagesSentCount += 1;
      else lastError = r.error;
    }
    for (const vid of videosToSend) {
      const r = await postToMetaWhatsApp({
        phoneNumberId: aiConfig?.waPhoneNumberId,
        accessToken: aiConfig?.waAccessToken,
        payload: vid.isDirectVideoFile
          ? {
              messaging_product: "whatsapp",
              to: externalId,
              type: "video",
              video: { link: vid.url, caption: `${title} (প্রোডাক্ট ভিডিও)` },
            }
          : {
              messaging_product: "whatsapp",
              to: externalId,
              type: "text",
              text: { body: `প্রোডাক্টটির ভিডিও এখানে দেখুন: ${vid.url}` },
            },
      });
      if (r.ok) videosSentCount += 1;
      else lastError = r.error;
    }
    return {
      imageSent: imagesSentCount > 0,
      videoSent: videosSentCount > 0,
      imagesSentCount,
      videosSentCount,
      error: lastError,
    };
  }

  return {
    imageSent: photosToSend.length > 0,
    videoSent: videosToSend.length > 0,
    imagesSentCount: photosToSend.length,
    videosSentCount: videosToSend.length,
    error: null,
  };
}

export async function summarizeOrdersByPhone(orders = []) {
  const byPhone = new Map();
  for (const o of orders) {
    const key = normalizeBdPhone11(o.customerPhone);
    if (!key) continue;
    if (!byPhone.has(key)) {
      byPhone.set(key, {
        phone: key,
        ordersCount: 0,
        deliveredCount: 0,
        activeCount: 0,
        cancelledReturnedCount: 0,
        totalSpent: 0,
        deliveredSpent: 0,
        lastOrderNumber: o.orderNumber,
        lastOrderStatus: o.status,
        lastOrderSource: o.source || "DIRECT",
        latestTrackingNumber: o.trackingNumber || null,
        lastOrderDate: o.createdAt,
        recentOrders: [],
      });
    }
    const stat = byPhone.get(key);
    stat.ordersCount += 1;
    if (o.status === "DELIVERED") {
      stat.deliveredCount += 1;
      stat.deliveredSpent = roundMoney(stat.deliveredSpent + Number(o.total || 0));
    }
    if (["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)) {
      stat.cancelledReturnedCount += 1;
    } else {
      stat.totalSpent = roundMoney(stat.totalSpent + Number(o.total || 0));
      if (o.status !== "DELIVERED") stat.activeCount += 1;
    }
    if (!stat.latestTrackingNumber && o.trackingNumber) {
      stat.latestTrackingNumber = o.trackingNumber;
    }
    if (stat.recentOrders.length < 8) {
      stat.recentOrders.push({
        id: o.id,
        orderNumber: o.orderNumber,
        status: o.status,
        total: o.total,
        source: o.source,
        trackingNumber: o.trackingNumber,
        courierPartner: o.courierPartner,
        createdAt: o.createdAt,
      });
    }
  }
  return byPhone;
}
