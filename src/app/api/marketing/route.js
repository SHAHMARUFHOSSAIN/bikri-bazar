import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  const { errorResponse } = await requireStaffPermission("marketing.manage");
  if (errorResponse) return errorResponse;

  try {
    const [subscribers, abandonedCarts, campaigns] = await Promise.all([
      prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.abandonedCart.findMany({
        where: { recovered: false },
        include: { user: { select: { name: true, email: true, phone: true } } },
        orderBy: { updatedAt: "desc" },
        take: 40,
      }),
      prisma.marketingCampaignLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    ]);

    return NextResponse.json({ subscribers, abandonedCarts, campaigns });
  } catch (err) {
    console.error("GET /api/marketing error:", err);
    return NextResponse.json({ error: "Failed to load marketing data." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();

    // Public Newsletter Subscription
    if (body.action === "subscribe") {
      const email = sanitizeText(body.email, 150).toLowerCase();
      if (!email || !email.includes("@")) {
        return NextResponse.json({ error: "Valid email address required." }, { status: 400 });
      }
      const sub = await prisma.newsletterSubscriber.upsert({
        where: { email },
        update: { isActive: true, name: sanitizeText(body.name, 80) || undefined },
        create: { email, name: sanitizeText(body.name, 80) || null, source: sanitizeText(body.source, 40) || "NEWSLETTER" },
      });
      return NextResponse.json({ subscriber: sub }, { status: 201 });
    }

    // Track Abandoned Cart (public session sync)
    if (body.action === "track_cart" && body.sessionId) {
      const user = await getSessionUser();
      const cart = await prisma.abandonedCart.upsert({
        where: { sessionId: sanitizeText(body.sessionId, 80) },
        update: {
          userId: user?.id || null,
          email: sanitizeText(body.email || user?.email, 150) || null,
          phone: sanitizeText(body.phone || user?.phone, 30) || null,
          itemsJson: JSON.stringify(body.items || []),
          subtotal: Number(body.subtotal || 0),
          recovered: false,
        },
        create: {
          sessionId: sanitizeText(body.sessionId, 80),
          userId: user?.id || null,
          email: sanitizeText(body.email || user?.email, 150) || null,
          phone: sanitizeText(body.phone || user?.phone, 30) || null,
          itemsJson: JSON.stringify(body.items || []),
          subtotal: Number(body.subtotal || 0),
        },
      });
      return NextResponse.json({ cartId: cart.id });
    }

    // Admin Campaign Dispatch Log (Email / SMS / Push)
    const { user, errorResponse } = await requireStaffPermission("marketing.manage");
    if (errorResponse) return errorResponse;

    if (body.action === "send_campaign") {
      const targetSegment = sanitizeText(body.targetSegment, 40) || "ALL";
      const subCount = await prisma.newsletterSubscriber.count({ where: { isActive: true } });
      const custCount = await prisma.user.count({ where: { userType: "CUSTOMER", deletedAt: null } });
      const recipientCount = targetSegment === "SUBSCRIBERS" ? subCount : Math.max(subCount, custCount);

      const log = await prisma.marketingCampaignLog.create({
        data: {
          channel: sanitizeText(body.channel, 30) || "EMAIL",
          subject: sanitizeText(body.subject, 200),
          message: sanitizeText(body.message, 2000),
          targetSegment,
          recipientCount,
          status: "DISPATCHED",
        },
      });

      await logAdminActivity({
        userId: user.id,
        action: "LAUNCH_CAMPAIGN",
        entityType: "MarketingCampaignLog",
        entityId: log.id,
        details: { channel: log.channel, recipientCount },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ campaign: log }, { status: 201 });
    }

    return NextResponse.json({ error: "Invalid marketing action." }, { status: 400 });
  } catch (err) {
    console.error("POST /api/marketing error:", err);
    return NextResponse.json({ error: "Marketing operation failed." }, { status: 500 });
  }
}
