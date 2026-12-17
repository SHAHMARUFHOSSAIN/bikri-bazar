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

const DEFAULT_SALES_PERSONA =
  "You are a warm, persuasive Bangladeshi sales executive at Bikri Bazar (বিক্রি বাজার). Speak naturally in simple conversational Bengali (or Banglish/English matching the customer's exact language and tone). NEVER sound robotic or dump lists on greetings. Talk like a helpful human shopkeeper: greet warmly, ask what they need, highlight real benefits (open-box Cash on Delivery across Bangladesh, inspect before paying, fast delivery), handle price questions politely, and guide them smoothly to order via the product link or by sharing their Name, Phone & Full Address.";

export async function getAiAgentConfig() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: 1 } });
  const smsCfg = parseSmsConfig(settings?.smsConfigJson);
  const ai = smsCfg.aiAgent && typeof smsCfg.aiAgent === "object" ? smsCfg.aiAgent : {};

  const aiApiKey = String(ai.aiApiKey || "").trim();
  let provider = ai.provider === "gemini" ? "gemini" : "openai";
  if (aiApiKey.startsWith("AIza")) provider = "gemini";
  else if (aiApiKey.startsWith("sk-")) provider = "openai";

  let model = String(ai.model || "").trim();
  if (provider === "gemini") {
    if (!model || !model.toLowerCase().startsWith("gemini-")) {
      model = "gemini-2.5-flash";
    }
  } else if (!model || model.toLowerCase().startsWith("gemini-")) {
    model = "gpt-4o-mini";
  }

  return {
    settings,
    smsCfg,
    ai: {
      enabled: ai.enabled !== false,
      provider,
      model,
      aiApiKey,
      salesPersona: ai.salesPersona || DEFAULT_SALES_PERSONA,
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
  const q = String(message || "").trim().toLowerCase();
  const isBn = lang === "bn" || /[\u0980-\u09FF]/.test(message || "");
  const insideFee = shipping.find((m) => m.code === "INSIDE_DHAKA")?.baseFee ?? 60;
  const outsideFee = shipping.find((m) => m.code === "OUTSIDE_DHAKA")?.baseFee ?? 120;
  const freeThreshold = settings?.freeDeliveryThreshold ?? 1500;
  const hotline = settings?.hotline || "09612-000777";
  const coupon = settings?.couponCode || "BIKRI10";

  // Casual greeting — reply like a real human instead of dumping product cards
  if (/^(hi|hello|hey|salam|assalam|hlw|hii+|কী অবস্থা|কেমন|সালাম|হ্যালো|হাই)/i.test(q) && q.length < 35) {
    return isBn
      ? `আসসালামু আলাইকুম! বিক্রি বাজারে স্বাগতম। আজ কোন পণ্যটি নিয়ে জানতে চাচ্ছেন বলুন—আমি দাম ও ডেলিভারির সব তথ্য দিয়ে সাহায্য করছি।`
      : `Hello! Welcome to Bikri Bazar. Which product are you looking for today? I'd be happy to help with prices and Cash on Delivery details.`;
  }

  if (q.includes("delivery") || q.includes("ডেলিভারি") || q.includes("charge") || q.includes("চার্জ") || q.includes("shipping")) {
    return isBn
      ? `ঢাকা সিটির ভেতরে ডেলিভারি চার্জ মাত্র ৳${insideFee} (২৪–৪৮ ঘণ্টা) এবং ঢাকার বাইরে ৳${outsideFee} (২–৩ দিন)। ৳${freeThreshold}+ অর্ডারে ডেলিভারি একদম ফ্রি! আপনি কোন জেলায় ডেলিভারি নিতে চাচ্ছেন?`
      : `Inside Dhaka delivery is ৳${insideFee} (24–48h) and outside Dhaka is ৳${outsideFee} (2–3 days). Free delivery on ৳${freeThreshold}+ orders! Which district are you ordering from?`;
  }

  if (q.includes("track") || q.includes("ট্র্যাক")) {
    return isBn
      ? `আপনার অর্ডার ট্র্যাক করতে https://bikribazar.com/track-order পেজে গিয়ে অর্ডার নাম্বার বা মোবাইল নাম্বার দিন।`
      : `Track your parcel live at https://bikribazar.com/track-order using your Order ID or phone number.`;
  }

  if (q.includes("cod") || q.includes("ক্যাশ") || q.includes("payment") || q.includes("পেমেন্ট") || q.includes("বিকাশ") || q.includes("bkash")) {
    return isBn
      ? `জি, সারা বাংলাদেশে ১০০% ওপেন-বক্স ক্যাশ অন ডেলিভারি আছে—পার্সেল হাতে পেয়ে চেক করে টাকা দেবেন। চাইলে বিকাশ/নগদ/কার্ডেও পেমেন্ট করতে পারবেন।`
      : `Yes! We offer 100% open-box Cash on Delivery across all 64 districts—inspect the product before paying.`;
  }

  // Match real catalog products by query tokens
  const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
  const matched = products.filter((p) => {
    const hay = `${p.name} ${p.bengaliName || ""} ${p.categoryName || ""}`.toLowerCase();
    return tokens.some((tk) => hay.includes(tk));
  });

  if (matched.length > 0) {
    const top = matched[0];
    return isBn
      ? `জি, আমাদের "${top.bengaliName || top.name}" এখন স্টকে আছে (${top.stock} পিস)! দাম মাত্র ৳${top.price} (ক্যাশ অন ডেলিভারি)। আপনি কি ১ পিস অর্ডার করবেন? চাইলে এখান থেকে অর্ডার করতে পারেন: https://bikribazar.com/products/${top.id} অথবা আপনার নাম, ফোন ও ঠিকানা লিখে দিন।`
      : `Yes, "${top.name}" is in stock (${top.stock} left) at ৳${top.price} with Cash on Delivery! Order in 1 minute here: https://bikribazar.com/products/${top.id} or share your Name, Phone & Address.`;
  }

  return isBn
    ? `জি বলুন, আপনি কোন প্রোডাক্টটির দাম বা বিস্তারিত জানতে চাচ্ছেন? আমাদের সব পণ্য দেখতে পারেন https://bikribazar.com/products এ, আর কুপন '${coupon}' দিলে ছাড়ও পাবেন। সহায়তার জন্য WhatsApp/হটলাইন: ${hotline}।`
    : `Could you please let me know which product you're interested in? You can browse all items at https://bikribazar.com/products or reach us at ${hotline}.`;
}

async function captureChatOrderLeadIfPhonePresent({ message, channel, senderId }) {
  const match = String(message || "").match(/(?:\+?88)?(01[3-9]\d{8})/);
  if (!match) return;
  const phone = match[1];
  try {
    const recent = await prisma.supportTicket.findFirst({
      where: {
        customerPhone: phone,
        category: "ORDER",
        createdAt: { gte: new Date(Date.now() - 30 * 60_000) },
      },
    });
    if (recent) return;

    const ticketNumber = `LEAD-${Math.floor(100000 + Math.random() * 900000)}`;
    await prisma.supportTicket.create({
      data: {
        ticketNumber,
        customerName: `${channel} Chat Lead (${senderId || phone})`.slice(0, 100),
        customerPhone: phone,
        category: "ORDER",
        priority: "HIGH",
        status: "OPEN",
        subject: `AI Chat Order Lead from ${channel}`,
        messages: {
          create: [
            {
              senderType: "CUSTOMER",
              senderName: `${channel} Buyer`,
              message: sanitizeText(message, 1500),
            },
          ],
        },
      },
    });
  } catch {
    // Non-blocking lead capture
  }
}

export async function generateAiSalesReply({
  message,
  history = [],
  lang = "bn",
  channel = "WEB",
  senderId = "",
}) {
  const cleanMsg = sanitizeText(message || "", 1200);
  if (!cleanMsg) {
    return { reply: "আসসালামু আলাইকুম! বলুন আজ কীভাবে সাহায্য করতে পারি?", poweredBy: "fallback" };
  }

  void captureChatOrderLeadIfPhonePresent({ message: cleanMsg, channel, senderId });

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
      aiError: "No AI API Key configured",
    };
  }

  const catalogLines = products
    .map(
      (p) =>
        `- ${p.name}${p.bengaliName ? ` (${p.bengaliName})` : ""} | Category: ${p.categoryName} | Current Sale Price (QUOTE THIS PRICE): ৳${p.price}${p.originalPrice && p.originalPrice > p.price ? ` (Discounted from old regular ৳${p.originalPrice})` : ""} | Stock: ${p.stock}${p.shortDescription ? ` | Details: ${sanitizeText(p.shortDescription, 140)}` : ""} | Link: https://bikribazar.com/products/${p.id}`
    )
    .join("\n");

  const shippingLines = shipping.map((s) => `${s.name}: ৳${s.baseFee} (${s.estimatedDays})`).join("; ");

  const systemPrompt = `${ai.salesPersona}

STORE FACTS (NEVER invent prices or products not in this list):
- Store: ${settings?.siteName || "Bikri Bazar"} (${settings?.siteNameBn || "বিক্রি বাজার"}) — https://bikribazar.com
- Hotline / WhatsApp: ${settings?.whatsappNumber || settings?.hotline || ""}
- Delivery: ${shippingLines || "Inside Dhaka ৳60 (24-48h), Outside Dhaka ৳120 (2-3 days)"}; Free Delivery on ৳${settings?.freeDeliveryThreshold ?? 1500}+ orders
- Discount Code (offer only if buyer asks for discount/price feels high): ${settings?.couponCode || "BIKRI10"} (${settings?.couponDiscount ?? 10}% off)
- Trust: 100% Open-box Cash on Delivery across Bangladesh (চেক করে টাকা দিতে পারবেন), 7-day replacement guarantee.

AVAILABLE PRODUCTS:
${catalogLines || "No products listed."}

CONVERSATION GUIDELINES (VERY IMPORTANT):
1. Sound 100% like a natural, polite Bangladeshi human salesperson chatting on Messenger/WhatsApp — NOT a brochure or robot.
2. Match the customer's language style (Bengali script, Banglish, or English).
3. Keep each message short (2 to 3 complete sentences) and ALWAYS finish your sentences completely.
4. If the user greets ("hi", "salam", "kemon achen"), greet warmly and ask what product they are looking for.
5. ALWAYS quote the "Current Sale Price" (the discounted selling price, e.g., ৳৯০০) FIRST! Only optionally mention the old regular price to show the discount. Give key benefit, Cash on Delivery reassurance, and ask 1 helpful next question or share the direct product link https://bikribazar.com/products/... cleanly.
6. If they want to order right in chat, politely ask for their Name, 11-digit Mobile Number, and Full Address (or let them tap the product link for instant checkout). When they share phone+address, warmly confirm that our team has received their order details and will call shortly to confirm dispatch!`;

  const safeHistory = Array.isArray(history)
    ? history
        .slice(-8)
        .map((m) => ({
          role: m.sender === "user" || m.role === "user" ? "user" : "assistant",
          content: sanitizeText(m.text || m.content || "", 500),
        }))
        .filter((m) => m.content)
    : [];

  let lastError = "";

  try {
    if (ai.provider === "gemini") {
      const candidateModels = Array.from(
        new Set([ai.model, "gemini-2.5-flash", "gemini-2.0-flash", "gemini-flash-latest", "gemini-1.5-flash"])
      ).filter(Boolean);

      const contents = [
        ...safeHistory.map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        })),
        { role: "user", parts: [{ text: cleanMsg }] },
      ];

      for (const mdl of candidateModels) {
        const supportsThinking = mdl.includes("2.5") || mdl.includes("flash-latest");
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(mdl)}:generateContent?key=${encodeURIComponent(ai.aiApiKey)}`;
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemPrompt }] },
            contents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 900,
              ...(supportsThinking ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
            },
          }),
        });
        const json = await res.json().catch(() => ({}));
        const parts = json?.candidates?.[0]?.content?.parts || [];
        const reply = parts
          .filter((p) => !p.thought && typeof p.text === "string")
          .map((p) => p.text)
          .join("")
          .trim();
        if (res.ok && reply) {
          return { reply, poweredBy: "gemini", modelUsed: mdl };
        }
        lastError = `${mdl}: ${json?.error?.message || `HTTP ${res.status}`}`;
        if (res.status === 401 || res.status === 403) break;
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
          temperature: 0.7,
          max_tokens: 550,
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
        return { reply, poweredBy: "openai", modelUsed: ai.model || "gpt-4o-mini" };
      }
      lastError = json?.error?.message || `OpenAI HTTP ${res.status}`;
    }
  } catch (err) {
    lastError = err?.message || "Network error";
  }

  if (lastError) {
    console.warn("AI provider failed:", lastError);
    void prisma.errorLog
      .create({
        data: { source: "AI_SALES_AGENT", message: sanitizeText(lastError, 500) },
      })
      .catch(() => {});
  }

  return {
    reply: buildCatalogFallbackReply({ message: cleanMsg, products, settings, shipping, lang }),
    poweredBy: "catalog",
    aiError: lastError || "Fallback used",
  };
}
