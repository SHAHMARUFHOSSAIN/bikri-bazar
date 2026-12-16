import { NextResponse } from "next/server";
import { generateAiSalesReply, getAiAgentConfig } from "@/lib/server/aiSalesAgent";

export const dynamic = "force-dynamic";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const mode = searchParams.get("hub.mode");
    const token = searchParams.get("hub.verify_token");
    const challenge = searchParams.get("hub.challenge");

    const { ai } = await getAiAgentConfig();
    if (mode === "subscribe" && token && token === ai.fbVerifyToken) {
      return new NextResponse(challenge || "", { status: 200 });
    }
    return NextResponse.json({ error: "Verification failed" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "Webhook verification error" }, { status: 500 });
  }
}

async function sendMessengerReply({ pageAccessToken, recipientId, text }) {
  await fetch(
    `https://graph.facebook.com/v21.0/me/messages?access_token=${encodeURIComponent(pageAccessToken)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipient: { id: recipientId },
        messaging_type: "RESPONSE",
        message: { text: String(text).slice(0, 1900) },
      }),
    }
  );
}

async function sendWhatsAppReply({ phoneNumberId, accessToken, to, text }) {
  await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(phoneNumberId)}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body: String(text).slice(0, 4000) },
      }),
    }
  );
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.entry)) {
      return NextResponse.json({ status: "ignored" });
    }

    const { ai } = await getAiAgentConfig();

    // Facebook Page Messenger Incoming Events
    if (body.object === "page" && ai.autoReplyMessenger && ai.fbPageAccessToken) {
      for (const entry of body.entry) {
        const events = Array.isArray(entry.messaging) ? entry.messaging : [];
        for (const ev of events) {
          const senderId = ev?.sender?.id;
          const text = ev?.message?.text;
          if (!senderId || !text || ev?.message?.is_echo) continue;
          const { reply } = await generateAiSalesReply({ message: text, lang: "bn" });
          if (reply) {
            await sendMessengerReply({
              pageAccessToken: ai.fbPageAccessToken,
              recipientId: senderId,
              text: reply,
            }).catch((err) => console.warn("Messenger reply failed:", err?.message));
          }
        }
      }
    }

    // WhatsApp Business Cloud API Incoming Events
    if (
      body.object === "whatsapp_business_account" &&
      ai.autoReplyWhatsapp &&
      ai.waPhoneNumberId &&
      ai.waAccessToken
    ) {
      for (const entry of body.entry) {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        for (const ch of changes) {
          const msgs = Array.isArray(ch?.value?.messages) ? ch.value.messages : [];
          for (const msg of msgs) {
            const from = msg?.from;
            const text = msg?.text?.body;
            if (!from || !text) continue;
            const { reply } = await generateAiSalesReply({ message: text, lang: "bn" });
            if (reply) {
              await sendWhatsAppReply({
                phoneNumberId: ai.waPhoneNumberId,
                accessToken: ai.waAccessToken,
                to: from,
                text: reply,
              }).catch((err) => console.warn("WhatsApp Cloud reply failed:", err?.message));
            }
          }
        }
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (err) {
    console.error("POST /api/webhooks/meta-chat error:", err);
    return NextResponse.json({ status: "ok" });
  }
}
