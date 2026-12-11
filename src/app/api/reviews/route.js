import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

async function recalculateProductRating(productId) {
  const agg = await prisma.review.aggregate({
    where: { productId, status: "APPROVED" },
    _avg: { rating: true },
    _count: { id: true },
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      rating: agg._avg.rating ? Math.round(agg._avg.rating * 10) / 10 : 5.0,
      reviewsCount: agg._count.id || 0,
    },
  });
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");
    const scope = searchParams.get("scope") || "public";

    if (scope === "admin") {
      const { errorResponse } = await requireStaffPermission("reviews.manage");
      if (errorResponse) return errorResponse;

      const reviews = await prisma.review.findMany({
        include: { product: { select: { name: true, sku: true, image: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      });
      return NextResponse.json({ reviews });
    }

    const where = { status: "APPROVED" };
    if (productId) where.productId = productId;

    const reviews = await prisma.review.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ reviews });
  } catch (err) {
    console.error("GET /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to load reviews." }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const user = await getSessionUser();
    const productId = body.productId;
    const rating = Math.min(5, Math.max(1, Math.round(Number(body.rating || 5))));
    const comment = sanitizeText(body.comment, 1500);
    const authorName = sanitizeText(body.authorName || user?.name, 100);

    if (!productId || !comment || !authorName) {
      return NextResponse.json({ error: "Product, name, and review comment are required." }, { status: 400 });
    }

    // Check if logged-in customer actually bought this product
    let isVerifiedPurchase = false;
    if (user?.id) {
      const priorOrder = await prisma.orderItem.findFirst({
        where: {
          productId,
          order: { userId: user.id, status: "DELIVERED" },
        },
      });
      isVerifiedPurchase = Boolean(priorOrder);
    }

    const review = await prisma.review.create({
      data: {
        productId,
        userId: user?.id || null,
        authorName,
        authorLocation: sanitizeText(body.authorLocation, 80) || "Bangladesh",
        rating,
        title: sanitizeText(body.title, 120) || null,
        comment,
        imagesJson: JSON.stringify(Array.isArray(body.images) ? body.images.slice(0, 4) : []),
        isVerifiedPurchase,
        status: "PENDING", // Require admin moderation before public display
      },
    });

    return NextResponse.json({ review, message: "Review submitted for verification." }, { status: 201 });
  } catch (err) {
    console.error("POST /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "Review ID required." }, { status: 400 });

    // Public report review action
    if (body.action === "report") {
      await prisma.review.update({
        where: { id: body.id },
        data: { isReported: true, reportReason: sanitizeText(body.reason, 300) || "Reported by customer" },
      });
      return NextResponse.json({ success: true });
    }

    const { user, errorResponse } = await requireStaffPermission("reviews.manage");
    if (errorResponse) return errorResponse;

    const existing = await prisma.review.findUnique({ where: { id: body.id } });
    if (!existing) return NextResponse.json({ error: "Review not found." }, { status: 404 });

    const updated = await prisma.review.update({
      where: { id: body.id },
      data: {
        ...(body.status ? { status: body.status } : {}),
        ...(body.adminReply !== undefined ? { adminReply: sanitizeText(body.adminReply, 1000), repliedAt: new Date() } : {}),
        ...(body.isReported !== undefined ? { isReported: Boolean(body.isReported) } : {}),
      },
    });

    await recalculateProductRating(existing.productId);
    await logAdminActivity({ userId: user.id, action: "MODERATE_REVIEW", entityType: "Review", entityId: updated.id, details: { status: updated.status }, ipAddress: getClientIp(req) });

    return NextResponse.json({ review: updated });
  } catch (err) {
    console.error("PATCH /api/reviews error:", err);
    return NextResponse.json({ error: "Failed to update review." }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireStaffPermission("reviews.manage");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  const existing = await prisma.review.findUnique({ where: { id } });
  if (existing) {
    await prisma.review.delete({ where: { id } });
    await recalculateProductRating(existing.productId);
    await logAdminActivity({ userId: user.id, action: "DELETE_REVIEW", entityType: "Review", entityId: id, ipAddress: getClientIp(req) });
  }
  return NextResponse.json({ success: true });
}
