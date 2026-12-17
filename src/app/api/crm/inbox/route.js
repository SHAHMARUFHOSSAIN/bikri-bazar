import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";
import { normalizeBdPhone11 } from "@/lib/server/courierBooking";
import { getAiAgentConfig, resolvePublicProductMedia } from "@/lib/server/aiSalesAgent";
import {
  recordOutgoingChat,
  sendMetaOutgoingMessage,
  sendMetaProductMedia,
  summarizeOrdersByPhone,
} from "@/lib/server/chatInbox";

export const dynamic = "force-dynamic";

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const channel = sanitizeText(searchParams.get("channel") || "", 24).toUpperCase();
    const crmStage = sanitizeText(searchParams.get("crmStage") || "", 32).toUpperCase();
    const followUpOnly = searchParams.get("followUpOnly") === "true";
    const q = sanitizeText(searchParams.get("q") || "", 120);
    const threadId = sanitizeText(searchParams.get("threadId") || "", 80);

    const where = {};
    if (channel && channel !== "ALL") where.channel = channel;
    if (crmStage && crmStage !== "ALL") where.crmStage = crmStage;
    if (followUpOnly) where.followUpAt = { not: null };
    if (q) {
      where.OR = [
        { customerName: { contains: q } },
        { customerPhone: { contains: q } },
        { externalId: { contains: q } },
        { lastMessage: { contains: q } },
      ];
    }

    const [threads, unreadAggregate, dueFollowUps, catalogProducts] = await Promise.all([
      prisma.chatThread.findMany({
        where,
        orderBy: { lastMessageAt: "desc" },
        take: 100,
      }),
      prisma.chatThread.aggregate({
        _sum: { unreadCount: true },
      }),
      prisma.chatThread.count({
        where: {
          followUpAt: { lte: new Date(Date.now() + 24 * 60 * 60_000) },
          crmStage: { notIn: ["DELIVERED", "COLD"] },
        },
      }),
      prisma.product.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        orderBy: [{ isBestSeller: "desc" }, { salesCount: "desc" }],
        take: 40,
        select: { id: true, name: true, bengaliName: true, price: true, videoUrl: true },
      }),
    ]);

    let activeThread = null;
    let customerSummary = null;
    let crmProfile = null;

    if (threadId) {
      activeThread = await prisma.chatThread.findUnique({
        where: { id: threadId },
        include: {
          messages: { orderBy: { createdAt: "asc" }, take: 120 },
        },
      });

      if (activeThread) {
        if (activeThread.unreadCount > 0 && searchParams.get("markRead") !== "false") {
          await prisma.chatThread
            .update({ where: { id: activeThread.id }, data: { unreadCount: 0 } })
            .catch(() => {});
          activeThread.unreadCount = 0;
        }

        const normPhone = normalizeBdPhone11(activeThread.customerPhone);
        if (normPhone) {
          const [matchingOrders, profile] = await Promise.all([
            prisma.order.findMany({
              where: {
                deletedAt: null,
                OR: [
                  { customerPhone: normPhone },
                  { customerPhone: { contains: normPhone.slice(-8) } },
                ],
              },
              orderBy: { createdAt: "desc" },
              take: 20,
            }),
            prisma.customerCrmProfile.findUnique({ where: { phone: normPhone } }),
          ]);
          const summaryMap = await summarizeOrdersByPhone(matchingOrders);
          customerSummary = summaryMap.get(normPhone) || null;
          crmProfile = profile || null;
        }
      }
    }

    return NextResponse.json({
      threads,
      activeThread,
      customerSummary,
      crmProfile,
      catalogProducts,
      stats: {
        totalThreads: threads.length,
        unreadTotal: unreadAggregate?._sum?.unreadCount || 0,
        dueFollowUps,
      },
    });
  } catch (err) {
    console.error("GET /api/crm/inbox error:", err);
    return NextResponse.json({ error: "Failed to load unified inbox." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const threadId = sanitizeText(body.threadId || "", 80);
    const replyText = sanitizeText(body.message || "", 3500);
    const productId = sanitizeText(body.productId || "", 80);
    const pauseAi = Boolean(body.pauseAi);

    if (!threadId || (!replyText && !productId)) {
      return NextResponse.json({ error: "Thread ID and message or product are required." }, { status: 400 });
    }

    const thread = await prisma.chatThread.findUnique({ where: { id: threadId } });
    if (!thread) {
      return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
    }

    const { ai } = await getAiAgentConfig();
    let msg = null;
    let lastError = null;

    if (replyText) {
      const sent = await sendMetaOutgoingMessage({
        channel: thread.channel,
        externalId: thread.externalId,
        text: replyText,
        aiConfig: ai,
      });

      msg = await recordOutgoingChat({
        threadId: thread.id,
        senderType: "STAFF",
        senderName: user.name || "Admin",
        text: replyText,
        externalMsgId: sent.externalMsgId || null,
        deliveryStatus: sent.ok ? "SENT" : "FAILED",
      });
      if (!sent.ok) lastError = sent.error;
    }

    if (productId && !lastError) {
      const product = await prisma.product.findFirst({
        where: { id: productId, deletedAt: null },
        select: {
          id: true,
          name: true,
          bengaliName: true,
          price: true,
          originalPrice: true,
          image: true,
          secondaryImage: true,
          galleryJson: true,
          videoUrl: true,
          attributesJson: true,
        },
      });
      if (product) {
        const media = resolvePublicProductMedia(product);
        const mediaRes = await sendMetaProductMedia({
          channel: thread.channel,
          externalId: thread.externalId,
          productMedia: media,
          includeAllPhotos: true,
          includeVideo: true,
          aiConfig: ai,
        });

        const captionText = `${media.bengaliName || media.name} — ৳${media.price} | অর্ডার/ডিটেইলস: ${media.productUrl}${media.videoUrl && thread.channel === "WEB" ? `\nভিডিও: ${media.videoUrl}` : ""}`;
        if (thread.channel === "WEB") {
          await sendMetaOutgoingMessage({ channel: "WEB", externalId: thread.externalId, text: captionText, aiConfig: ai });
        }

        const sentParts = [
          mediaRes.imagesSentCount ? `${mediaRes.imagesSentCount} Photo(s)` : "",
          mediaRes.videosSentCount ? `${mediaRes.videosSentCount} Video(s)` : "",
        ].filter(Boolean).join(" + ") || "Link";
        msg = await recordOutgoingChat({
          threadId: thread.id,
          senderType: "STAFF",
          senderName: user.name || "Admin",
          text: thread.channel === "WEB" ? captionText : `[Sent ${sentParts}: ${media.bengaliName || media.name} — ৳${media.price}] ${media.productUrl}`,
          deliveryStatus: mediaRes.error ? "FAILED" : "SENT",
        });
        if (mediaRes.error && !mediaRes.imageSent && !mediaRes.videoSent) {
          lastError = mediaRes.error;
        }
      }
    }

    if (pauseAi && !thread.aiPaused) {
      await prisma.chatThread.update({
        where: { id: thread.id },
        data: { aiPaused: true },
      });
    }

    if (lastError) {
      return NextResponse.json(
        {
          error: lastError || "Meta refused delivery (may be past 24-hour customer window).",
          message: msg,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true, message: msg });
  } catch (err) {
    console.error("POST /api/crm/inbox error:", err);
    return NextResponse.json({ error: "Failed to send reply." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("customers.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const threadId = sanitizeText(body.threadId || "", 80);
    if (!threadId) {
      return NextResponse.json({ error: "threadId is required." }, { status: 400 });
    }

    const normPhone =
      body.customerPhone !== undefined ? normalizeBdPhone11(body.customerPhone) || null : undefined;
    const followUpAtVal =
      body.followUpAt === null || body.followUpAt === ""
        ? body.followUpAt === "" || body.followUpAt === null
          ? null
          : undefined
        : body.followUpAt
          ? new Date(body.followUpAt)
          : undefined;

    const updated = await prisma.chatThread.update({
      where: { id: threadId },
      data: {
        ...(body.aiPaused !== undefined ? { aiPaused: Boolean(body.aiPaused) } : {}),
        ...(body.crmStage ? { crmStage: sanitizeText(body.crmStage, 32).toUpperCase() } : {}),
        ...(body.customerQuality !== undefined
          ? { customerQuality: sanitizeText(body.customerQuality || "", 32).toUpperCase() || null }
          : {}),
        ...(body.customerName !== undefined ? { customerName: sanitizeText(body.customerName, 150) || null } : {}),
        ...(normPhone !== undefined ? { customerPhone: normPhone } : {}),
        ...(followUpAtVal !== undefined ? { followUpAt: followUpAtVal } : {}),
        ...(body.followUpNote !== undefined ? { followUpNote: sanitizeText(body.followUpNote, 1000) || null } : {}),
        ...(body.markRead ? { unreadCount: 0 } : {}),
      },
    });

    const syncPhone = normalizeBdPhone11(updated.customerPhone);
    if (syncPhone) {
      await prisma.customerCrmProfile
        .upsert({
          where: { phone: syncPhone },
          update: {
            ...(updated.customerName ? { name: updated.customerName } : {}),
            ...(body.crmStage ? { crmStage: updated.crmStage } : {}),
            ...(body.customerQuality ? { quality: updated.customerQuality || "GOOD" } : {}),
            ...(followUpAtVal !== undefined ? { followUpAt: followUpAtVal } : {}),
            ...(body.followUpNote !== undefined ? { followUpNote: updated.followUpNote } : {}),
          },
          create: {
            phone: syncPhone,
            name: updated.customerName || syncPhone,
            crmStage: updated.crmStage,
            quality: updated.customerQuality || "GOOD",
            followUpAt: updated.followUpAt,
            followUpNote: updated.followUpNote,
          },
        })
        .catch(() => {});
    }

    await logAdminActivity({
      userId: user.id,
      action: "UPDATE_INBOX_CRM",
      entityType: "ChatThread",
      entityId: threadId,
      details: { aiPaused: updated.aiPaused, crmStage: updated.crmStage, phone: updated.customerPhone },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ thread: updated });
  } catch (err) {
    console.error("PATCH /api/crm/inbox error:", err);
    return NextResponse.json({ error: "Failed to update conversation CRM." }, { status: 500 });
  }
}
