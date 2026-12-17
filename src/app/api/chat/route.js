import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, hasPermission } from "@/lib/server/auth";
import { sanitizeText, checkRateLimit, getClientIp, logAdminActivity } from "@/lib/server/security";
import { generateAiSalesReply, getAiAgentConfig } from "@/lib/server/aiSalesAgent";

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

export async function GET() {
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

    const result = await generateAiSalesReply({ message, history, lang, channel: "WEB" });
    if (body.testMode) {
      const user = await getSessionUser();
      if (canManageAi(user)) {
        return NextResponse.json(result);
      }
    }
    return NextResponse.json({ reply: result.reply, poweredBy: result.poweredBy });
  } catch (err) {
    console.error("POST /api/chat error:", err);
    return NextResponse.json({ error: "Failed to generate reply." }, { status: 500 });
  }
}
