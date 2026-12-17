import { NextResponse } from "next/server";
import { generateAiSalesReply, getAiAgentConfig } from "@/lib/server/aiSalesAgent";
import {
  getThreadHistoryForAi,
  recordIncomingChat,
  recordOutgoingChat,
  sendMetaOutgoingMessage,
} from "@/lib/server/chatInbox";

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

export async function POST(req) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.entry)) {
      return NextResponse.json({ status: "ignored" });
    }

    const { ai } = await getAiAgentConfig();

    // Facebook Page Messenger Incoming Events — always log to Admin Inbox
    if (body.object === "page") {
      for (const entry of body.entry) {
        const events = Array.isArray(entry.messaging) ? entry.messaging : [];
        for (const ev of events) {
          const senderId = ev?.sender?.id;
          const text = ev?.message?.text;
          if (!senderId || !text || ev?.message?.is_echo) continue;

          const { thread, shouldAutoReply } = await recordIncomingChat({
            channel: "MESSENGER",
            externalId: senderId,
            source: "META",
            text,
            externalMsgId: ev?.message?.mid || null,
            fbPageAccessToken: ai.fbPageAccessToken,
          }).catch(() => ({ thread: null, shouldAutoReply: true }));

          if (ai.autoReplyMessenger && ai.fbPageAccessToken && shouldAutoReply) {
            const history = thread ? await getThreadHistoryForAi(thread.id, 8).catch(() => []) : [];
            const { reply } = await generateAiSalesReply({
              message: text,
              history: history.slice(0, -1),
              lang: "bn",
              channel: "MESSENGER",
              senderId,
            });
            if (reply) {
              const sent = await sendMetaOutgoingMessage({
                channel: "MESSENGER",
                externalId: senderId,
                text: reply,
                aiConfig: ai,
              }).catch(() => ({ ok: false }));

              if (thread) {
                await recordOutgoingChat({
                  threadId: thread.id,
                  senderType: "AI",
                  senderName: "Bikri Bazar AI",
                  text: reply,
                  externalMsgId: sent.externalMsgId || null,
                  deliveryStatus: sent.ok ? "SENT" : "FAILED",
                }).catch(() => {});
              }
            }
          }
        }
      }
    }

    // WhatsApp Business Cloud API Incoming Events — always log to Admin Inbox
    if (body.object === "whatsapp_business_account") {
      for (const entry of body.entry) {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        for (const ch of changes) {
          const contacts = Array.isArray(ch?.value?.contacts) ? ch.value.contacts : [];
          const msgs = Array.isArray(ch?.value?.messages) ? ch.value.messages : [];
          for (const msg of msgs) {
            const from = msg?.from;
            const text = msg?.text?.body;
            if (!from || !text) continue;

            const contactProfile = contacts.find((c) => c?.wa_id === from);
            const senderName = contactProfile?.profile?.name || "";

            const { thread, shouldAutoReply } = await recordIncomingChat({
              channel: "WHATSAPP",
              externalId: from,
              senderName,
              source: "WHATSAPP",
              text,
              externalMsgId: msg?.id || null,
            }).catch(() => ({ thread: null, shouldAutoReply: true }));

            if (ai.autoReplyWhatsapp && ai.waPhoneNumberId && ai.waAccessToken && shouldAutoReply) {
              const history = thread ? await getThreadHistoryForAi(thread.id, 8).catch(() => []) : [];
              const { reply } = await generateAiSalesReply({
                message: text,
                history: history.slice(0, -1),
                lang: "bn",
                channel: "WHATSAPP",
                senderId: from,
              });
              if (reply) {
                const sent = await sendMetaOutgoingMessage({
                  channel: "WHATSAPP",
                  externalId: from,
                  text: reply,
                  aiConfig: ai,
                }).catch(() => ({ ok: false }));

                if (thread) {
                  await recordOutgoingChat({
                    threadId: thread.id,
                    senderType: "AI",
                    senderName: "Bikri Bazar AI",
                    text: reply,
                    externalMsgId: sent.externalMsgId || null,
                    deliveryStatus: sent.ok ? "SENT" : "FAILED",
                  }).catch(() => {});
                }
              }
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
