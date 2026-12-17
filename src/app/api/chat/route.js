import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, hasPermission } from "@/lib/server/auth";
import { sanitizeText, checkRateLimit, getClientIp, logAdminActivity } from "@/lib/server/security";
import { generateAiSalesReply, getAiAgentConfig } from "@/lib/server/aiSalesAgent";
import { recordIncomingChat, recordOutgoingChat } from "@/lib/server/chatInbox";

export const dynamic = "force-dynamic";

function canManageAi(user) {
  return (
    user &&
    user.userType !== "CUSTOMER" &&
    (hasPermission(user, "cms.manage") ||
      hasPermission(user, "marketing.manage") ||
      hasPermission(user, "settings.manage"))
  );
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const sessionId = sanitizeText(searchParams.get("sessionId") || "", 120);
  if (sessionId) {
    const thread = await prisma.chatThread
      .findUnique({
        where: { channel_externalId: { channel: "WEB", externalId: sessionId } },
        include: {
          messages: { orderBy: { createdAt: "asc" }, take: 50 },
        },
      })
      .catch(() => null);
    return NextResponse.json({
      aiPaused: Boolean(thread?.aiPaused),
      messages: (thread?.messages || []).map((m) => ({
        id: m.id,
        sender: m.senderType === "CUSTOMER" ? "user" : "bot",
        senderType: m.senderType,
        senderName: m.senderName,
        text: m.body,
        createdAt: m.createdAt,
      })),
    });
  }

  const user = await getSessionUser();
  if (!canManageAi(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { ai } = await getAiAgentConfig();
  return NextResponse.json({
    config: {
      enabled: ai.enabled,
      provider: ai.provider,
      model: ai.model,
      salesPersona: ai.salesPersona,
      autoReplyMessenger: ai.autoReplyMessenger,
      autoReplyWhatsapp: ai.autoReplyWhatsapp,
      fbVerifyToken: ai.fbVerifyToken,
      waPhoneNumberId: ai.waPhoneNumberId,
      hasAiApiKey: Boolean(ai.aiApiKey),
      hasFbPageToken: Boolean(ai.fbPageAccessToken),
      hasWaAccessToken: Boolean(ai.waAccessToken),
    },
  });
}

export async function PUT(req) {
  const user = await getSessionUser();
  if (!canManageAi(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { smsCfg, ai: prev } = await getAiAgentConfig();

    const rawKey = sanitizeText(body.aiApiKey || "", 300) || prev.aiApiKey;
    let provider = body.provider === "gemini" ? "gemini" : "openai";
    if (String(rawKey).startsWith("AIza")) provider = "gemini";
    else if (String(rawKey).startsWith("sk-")) provider = "openai";

    let model = sanitizeText(body.model || "", 60);
    if (provider === "gemini" && (!model || !model.toLowerCase().startsWith("gemini-"))) {
      model = "gemini-2.5-flash";
    } else if (provider === "openai" && (!model || model.toLowerCase().startsWith("gemini-"))) {
      model = "gpt-4o-mini";
    }

    const nextAi = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : prev.enabled,
      provider,
      model,
      aiApiKey: rawKey,
      salesPersona: sanitizeText(body.salesPersona ?? prev.salesPersona, 1500),
      autoReplyMessenger:
        body.autoReplyMessenger !== undefined ? Boolean(body.autoReplyMessenger) : prev.autoReplyMessenger,
      autoReplyWhatsapp:
        body.autoReplyWhatsapp !== undefined ? Boolean(body.autoReplyWhatsapp) : prev.autoReplyWhatsapp,
      fbVerifyToken: sanitizeText(body.fbVerifyToken || "", 120) || prev.fbVerifyToken || "bikribazar_verify_2026",
      fbPageAccessToken: sanitizeText(body.fbPageAccessToken || "", 500) || prev.fbPageAccessToken,
      waPhoneNumberId: sanitizeText(body.waPhoneNumberId || "", 80) || prev.waPhoneNumberId,
      waAccessToken: sanitizeText(body.waAccessToken || "", 500) || prev.waAccessToken,
    };

    const mergedSms = JSON.stringify({ ...smsCfg, aiAgent: nextAi });
    await prisma.siteSettings.upsert({
      where: { id: 1 },
      update: { smsConfigJson: mergedSms },
      create: {
        id: 1,
        address: "Dhaka, Bangladesh",
        addressEn: "Dhaka, Bangladesh",
        smsConfigJson: mergedSms,
      },
    });

    await logAdminActivity({
      userId: user.id,
      action: "UPDATE_AI_SALES_AGENT",
      entityType: "SiteSettings",
      details: {
        provider: nextAi.provider,
        model: nextAi.model,
        autoReplyMessenger: nextAi.autoReplyMessenger,
        autoReplyWhatsapp: nextAi.autoReplyWhatsapp,
      },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      success: true,
      config: {
        enabled: nextAi.enabled,
        provider: nextAi.provider,
        model: nextAi.model,
        salesPersona: nextAi.salesPersona,
        autoReplyMessenger: nextAi.autoReplyMessenger,
        autoReplyWhatsapp: nextAi.autoReplyWhatsapp,
        fbVerifyToken: nextAi.fbVerifyToken,
        waPhoneNumberId: nextAi.waPhoneNumberId,
        hasAiApiKey: Boolean(nextAi.aiApiKey),
        hasFbPageToken: Boolean(nextAi.fbPageAccessToken),
        hasWaAccessToken: Boolean(nextAi.waAccessToken),
      },
    });
  } catch (err) {
    console.error("PUT /api/chat error:", err);
    return NextResponse.json({ error: "Failed to save AI Sales Agent configuration." }, { status: 500 });
  }
}

export async function POST(req) {
  const ip = getClientIp(req);
  const rl = checkRateLimit(`chat:${ip}`, 40, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many messages. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const message = sanitizeText(body.message || "", 1200);
    const lang = body.lang === "en" ? "en" : "bn";
    const history = Array.isArray(body.history) ? body.history : [];
    const sessionId = sanitizeText(body.sessionId || "", 120);
    const source = sanitizeText(body.source || "DIRECT", 30).toUpperCase();

    if (body.testMode) {
      const user = await getSessionUser();
      if (canManageAi(user)) {
        const result = await generateAiSalesReply({ message, history, lang, channel: "WEB" });
        return NextResponse.json(result);
      }
    }

    let thread = null;
    let shouldAutoReply = true;
    if (sessionId && message) {
      const logged = await recordIncomingChat({
        channel: "WEB",
        externalId: sessionId,
        source,
        text: message,
      }).catch(() => ({ thread: null, shouldAutoReply: true }));
      thread = logged.thread;
      shouldAutoReply = logged.shouldAutoReply;
    }

    if (!shouldAutoReply) {
      return NextResponse.json({ reply: "", aiPaused: true, poweredBy: "human_agent" });
    }

    const result = await generateAiSalesReply({ message, history, lang, channel: "WEB", senderId: sessionId });
    if (thread && result.reply) {
      await recordOutgoingChat({
        threadId: thread.id,
        senderType: "AI",
        senderName: "Bikri Bazar AI",
        text: result.reply,
      }).catch(() => {});
    }

    return NextResponse.json({
      reply: result.reply,
      mediaProducts: result.mediaProducts || [],
      poweredBy: result.poweredBy,
    });
  } catch (err) {
    console.error("POST /api/chat error:", err);
    return NextResponse.json({ error: "Failed to generate reply." }, { status: 500 });
  }
}
