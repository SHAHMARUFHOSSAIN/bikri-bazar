import prisma from "./prisma";
import { sanitizeText } from "./security";

export function parseSmsConfig(raw) {
  if (!raw) return {};
  if (typeof raw === "object") return raw;
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function getAiAgentConfig() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const smsCfg = parseSmsConfig(settings?.smsConfigJson);
  const ai = smsCfg.aiAgent && typeof smsCfg.aiAgent === "object" ? smsCfg.aiAgent : {};

  return {
    settings,
    smsCfg,
    ai: {
      enabled: ai.enabled !== false,
      provider: ai.provider === "gemini" ? "gemini" : "openai",
      model: ai.model || (ai.provider === "gemini" ? "gemini-2.0-flash" : "gpt-4o-mini"),
      aiApiKey: ai.aiApiKey || "",
      salesPersona:
        ai.salesPersona ||
        "You are Bikri Bazar's friendly Bangladeshi sales executive. Reply naturally in Bengali (or English if asked in English). Be persuasive, honest, and concise. Highlight Cash on Delivery across Bangladesh, inspect-before-paying trust, and share the exact product link so the customer orders immediately.",
      autoReplyMessenger: Boolean(ai.autoReplyMessenger),
      autoReplyWhatsapp: Boolean(ai.autoReplyWhatsapp),
      fbVerifyToken: ai.fbVerifyToken || "bikribazar_verify_2026",
      fbPageAccessToken: ai.fbPageAccessToken || "",
      waPhoneNumberId: ai.waPhoneNumberId || "",
      waAccessToken: ai.waAccessToken || "",
    },
  };
}

function buildCatalogFallbackReply({ message, products, settings, shipping, lang }) {
  const q = String(message || "").toLowerCase();
  const isBn = lang === "bn" || /[\u0980-\u09FF]/.test(message || "");
  const insideFee = shipping.find((m) => m.code === "INSIDE_DHAKA")?.baseFee ?? 60;
  const outsideFee = shipping.find((m) => m.code === "OUTSIDE_DHAKA")?.baseFee ?? 120;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 1500;
  const hotline = settings?.hotline || "09612-000777";
  const coupon = settings?.couponCode || "BIKRI10";

  if (q.includes("delivery") || q.includes("ডেলিভারি") || q.includes("charge") || q.includes("চার্জ") || q.includes("shipping")) {
    return isBn
      ? `ঢাকা সিটিতে ডেলিভারি চার্জ মাত্র ৳${insideFee} (২৪–৪৮ ঘণ্টা) এবং ঢাকার বাইরে ৳${outsideFee} (২–৩ দিন)। ৳${freeThreshold}+ অর্ডারে ডেলিভারি ফ্রি! সারা বাংলাদেশে ক্যাশ অন ডেলিভারি সুবিধা রয়েছে।`
      : `Inside Dhaka delivery is ৳${insideFee} (24–48h) and outside Dhaka is ৳${outsideFee} (2–3 days). Free delivery on orders ৳${freeThreshold}+ with Cash on Delivery nationwide.`;
  }

  if (q.includes("track") || q.includes("ট্র্যাক")) {
    return isBn
      ? `আপনার অর্ডার ট্র্যাক করতে https://bikribazar.com/track-order পেজে গিয়ে অর্ডার নাম্বার (যেমন BB-123456) বা ফোন নাম্বার দিন।`
      : `Track your parcel live at https://bikribazar.com/track-order using your Order ID or phone number.`;
  }

  if (q.includes("cod") || q.includes("ক্যাশ") || q.includes("payment") || q.includes("পেমেন্ট") || q.includes("বিকাশ") || q.includes("bkash")) {
    return isBn
      ? `হ্যাঁ! সারা বাংলাদেশে ১০০% ওপেন-বক্স ক্যাশ অন ডেলিভারি (পণ্য দেখে টাকা দেওয়ার সুবিধা) আছে। চাইলে বিকাশ/নগদ/কার্ডেও পেমেন্ট করতে পারবেন।`
      : `Yes! Open-box Cash on Delivery is available across all 64 districts, along with bKash, Nagad, Rocket & cards.`;
  }

  // Match real catalog products by query tokens
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const matched = products.filter((p) => {
    const hay = `${p.name} ${p.bengaliName || ""} ${p.categoryName || ""}`.toLowerCase();
    return tokens.some((tk) => hay.includes(tk));
  });

  const picks = (matched.length > 0 ? matched : products).slice(0, 3);
  if (picks.length > 0) {
    const lines = picks.map(
      (p) =>
        `• ${isBn && p.bengaliName ? p.bengaliName : p.name} — ৳${p.price} (স্টক: ${p.stock}) 👉 https://bikribazar.com/products/${p.id}`
    );
    return isBn
      ? `${matched.length > 0 ? "আপনার পছন্দের পণ্যটি স্টকে আছে!" : "আমাদের জনপ্রিয় পণ্যগুলো দেখুন:"}\n${lines.join("\n")}\n\nডেলিভারি: ঢাকা ৳${insideFee}, বাইরে ৳${outsideFee} (ক্যাশ অন ডেলিভারি)। লিংকে ক্লিক করে এখনই অর্ডার করতে পারেন, অথবা সহায়তার জন্য WhatsApp/হটলাইন: ${hotline}। কুপন: ${coupon}`
      : `${matched.length > 0 ? "Good news! Here is what we have in stock:" : "Popular in-stock items:"}\n${lines.join("\n")}\n\nCash on Delivery nationwide (Dhaka ৳${insideFee} / Outside ৳${outsideFee}). Click any product link to order instantly!`;
  }

  return isBn
    ? `আসসালামু আলাইকুম! বিক্রি বাজারে স্বাগতম। যেকোনো পণ্য অর্ডার করতে https://bikribazar.com/products ভিজিট করুন অথবা WhatsApp/হটলাইন ${hotline}-এ যোগাযোগ করুন।`
    : `Welcome to Bikri Bazar! Browse all products at https://bikribazar.com/products or reach us at ${hotline}.`;
}

export async function generateAiSalesReply({ message, history = [], lang = "bn" }) {
  const cleanMsg = sanitizeText(message || "", 1200);
  if (!cleanMsg) {
    return { reply: "আপনি কীভাবে সাহায্য পেতে চান বলুন!", poweredBy: "fallback" };
  }

  const [{ settings, ai }, products, shipping] = await Promise.all([
    getAiAgentConfig(),
    prisma.product.findMany({
      where: { deletedAt: null, status: "PUBLISHED", stock: { gt: 0 } },
      orderBy: [{ isBestSeller: "desc" }, { salesCount: "desc" }, { createdAt: "desc" }],
      take: 25,
      select: {
        id: true,
        name: true,
        bengaliName: true,
        price: true,
        originalPrice: true,
        stock: true,
        categoryName: true,
        shortDescription: true,
      },
    }),
    prisma.shippingMethod.findMany({ where: { isEnabled: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  if (!ai.aiApiKey) {
    return {
      reply: buildCatalogFallbackReply({ message: cleanMsg, products, settings, shipping, lang }),
      poweredBy: "catalog",
    };
  }

  const catalogLines = products
    .map(
      (p) =>
        `- ${p.name}${p.bengaliName ? ` (${p.bengaliName})` : ""} | Category: ${p.categoryName} | Price: ৳${p.price}${p.originalPrice ? ` (Was ৳${p.originalPrice})` : ""} | In Stock: ${p.stock} | Order Link: https://bikribazar.com/products/${p.id}`
    )
    .join("\n");

  const shippingLines = shipping.map((s) => `${s.name}: ৳${s.baseFee} (${s.estimatedDays})`).join("; ");

  const systemPrompt = `${ai.salesPersona}

STORE FACTS (NEVER invent prices or products outside this list):
Store Name: ${settings?.siteName || "Bikri Bazar"} (${settings?.siteNameBn || "বিক্রি বাজার"})
Website: https://bikribazar.com
Hotline / WhatsApp: ${settings?.whatsappNumber || settings?.hotline || ""}
Shipping: ${shippingLines || "Inside Dhaka ৳60, Outside Dhaka ৳120"}; Free Delivery over ৳${settings?.freeDeliveryThreshold ?? 1500}
Active Promo Code: ${settings?.couponCode || "BIKRI10"} (${settings?.couponDiscount ?? 10}% off)
Payment: Open-box Cash on Delivery across 64 districts of Bangladesh, bKash, Nagad, Rocket, Cards.
Order Tracking: https://bikribazar.com/track-order

LIVE IN-STOCK PRODUCTS:
${catalogLines || "No products listed."}

RULES:
- Reply concisely (2–5 short sentences) so it reads nicely in chat/WhatsApp/Messenger.
- Always share the exact https://bikribazar.com/products/... link when recommending a product so the buyer can click and order directly.
- If they want to order directly in chat, encourage clicking the product link for 1-minute Cash on Delivery checkout OR sharing their Name, Phone, and Full Address.`;

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-6)
        .map((m) => ({
          role: m.sender === "user" || m.role === "user" ? "user" : "assistant",
          content: sanitizeText(m.text || m.content || "", 500),
        }))
        .filter((m) => m.content)
    : [];

  try {
    if (ai.provider === "gemini") {
      const model = sanitizeText(ai.model || "gemini-2.0-flash", 60);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(ai.aiApiKey)}`;
      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: cleanMsg }] },
      ];
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.6, maxOutputTokens: 350 },
        }),
      });
      const json = await res.json().catch(() => ({}));
      const reply = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (res.ok && reply) {
        return { reply, poweredBy: "gemini" };
      }
    } else {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${ai.aiApiKey}`,
        },
        body: JSON.stringify({
          model: ai.model || "gpt-4o-mini",
          temperature: 0.6,
          max_tokens: 350,
          messages: [
            { role: "system", content: systemPrompt },
            ...safeHistory,
            { role: "user", content: cleanMsg },
          ],
        }),
      });
      const json = await res.json().catch(() => ({}));
      const reply = json?.choices?.[0]?.message?.content?.trim();
      if (res.ok && reply) {
        return { reply, poweredBy: "openai" };
      }
    }
  } catch (err) {
    console.warn("AI provider call failed, using live catalog fallback:", err?.message);
  }

  return {
    reply: buildCatalogFallbackReply({ message: cleanMsg, products, settings, shipping, lang }),
    poweredBy: "catalog",
  };
}
