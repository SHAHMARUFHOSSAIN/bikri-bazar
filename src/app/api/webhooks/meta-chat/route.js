import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { generateAiSalesReply, getAiAgentConfig } from "@/lib/server/aiSalesAgent";
import { sanitizeText } from "@/lib/server/security";

export const dynamic = "force-dynamic";

const chatMemory = globalThis.__bbMetaChatMemory || new Map();
if (!globalThis.__bbMetaChatMemory) {
  globalThis.__bbMetaChatMemory = chatMemory;
}

function getConversationHistory(key) {
  const entry = chatMemory.get(key);
  if (!entry) return [];
  if (Date.now() - entry.updatedAt > 2 * 60 * 60_000) {
    chatMemory.delete(key);
    return [];
  }
  return entry.turns || [];
}

function pushConversationTurn(key, userText, botReply) {
  const prev = getConversationHistory(key);
  const next = [
    ...prev,
    { role: "user", content: userText },
    { role: "assistant", content: botReply },
  ].slice(-8);
  chatMemory.set(key, { updatedAt: Date.now(), turns: next });
}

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
  const res = await fetch(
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
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    void prisma.errorLog
      .create({ data: { source: "META_MESSENGER_SEND", message: sanitizeText(`HTTP ${res.status}: ${body}`, 500) } })
      .catch(() => {});
  }
}

async function sendWhatsAppReply({ phoneNumberId, accessToken, to, text }) {
  const res = await fetch(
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
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    void prisma.errorLog
      .create({ data: { source: "META_WHATSAPP_SEND", message: sanitizeText(`HTTP ${res.status}: ${body}`, 500) } })
      .catch(() => {});
  }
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
          const memKey = `fb:${senderId}`;
          const history = getConversationHistory(memKey);
          const { reply } = await generateAiSalesReply({
            message: text,
            history,
            lang: "bn",
            channel: "MESSENGER",
            senderId,
          });
          if (reply) {
            pushConversationTurn(memKey, text, reply);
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
            const memKey = `wa:${from}`;
            const history = getConversationHistory(memKey);
            const { reply } = await generateAiSalesReply({
              message: text,
              history,
              lang: "bn",
              channel: "WHATSAPP",
              senderId: from,
            });
            if (reply) {
              pushConversationTurn(memKey, text, reply);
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
