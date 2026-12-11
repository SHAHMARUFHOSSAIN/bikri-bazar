import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { getSessionUser, requireStaffPermission } from "@/lib/server/auth";
import { formatCouponDto, roundMoney } from "@/lib/server/formatters";
import { sanitizeText, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const validateCode = sanitizeText(searchParams.get("validate") || "", 50).toUpperCase();
    const subtotal = Number(searchParams.get("subtotal") || 0);

    // Public coupon validation endpoint for Cart / Checkout
    if (validateCode) {
      const user = await getSessionUser();
      const coupon = await prisma.coupon.findUnique({ where: { code: validateCode } });
      const now = new Date();
      if (
        !coupon ||
        !coupon.isActive ||
        (coupon.expiresAt && coupon.expiresAt < now) ||
        (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) ||
        subtotal < (coupon.minSpend || 0) ||
        (coupon.customerId && coupon.customerId !== user?.id)
      ) {
        return NextResponse.json(
          { valid: false, error: "Invalid, expired, or minimum spend not met for this coupon." },
          { status: 400 }
        );
      }

      let discountAmount = 0;
      if (coupon.discountType === "FIXED") {
        discountAmount = roundMoney(Math.min(subtotal, coupon.discountVal));
      } else if (coupon.discountType === "PERCENTAGE") {
        discountAmount = roundMoney((subtotal * coupon.discountVal) / 100);
        if (coupon.maxDiscount) discountAmount = Math.min(discountAmount, coupon.maxDiscount);
      }

      return NextResponse.json({
        valid: true,
        coupon: formatCouponDto(coupon),
        discountAmount,
        freeShipping: coupon.discountType === "FREE_SHIPPING",
      });
    }

    const [coupons, campaigns] = await Promise.all([
      prisma.coupon.findMany({ orderBy: { createdAt: "desc" } }),
      prisma.campaign.findMany({ orderBy: { startsAt: "desc" } }),
    ]);

    return NextResponse.json({
      coupons: coupons.map(formatCouponDto),
      campaigns,
    });
  } catch (err) {
    console.error("GET /api/coupons error:", err);
    return NextResponse.json({ error: "Failed to load coupons." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("coupons.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    if (body.kind === "campaign") {
      const campaign = await prisma.campaign.create({
        data: {
          title: sanitizeText(body.title, 150),
          titleBn: sanitizeText(body.titleBn, 150) || null,
          type: sanitizeText(body.type, 30) || "FLASH_SALE",
          discountPercent: Number(body.discountPercent || 10),
          startsAt: body.startsAt ? new Date(body.startsAt) : new Date(),
          endsAt: body.endsAt ? new Date(body.endsAt) : new Date(Date.now() + 3 * 86400_000),
          bannerImage: body.bannerImage || null,
          productIdsJson: JSON.stringify(body.productIds || []),
          isActive: body.isActive !== false,
        },
      });
      return NextResponse.json({ campaign }, { status: 201 });
    }

    const code = sanitizeText(body.code, 40).toUpperCase();
    if (!code) return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });

    const discountType = body.discountType || (body.discountFlat ? "FIXED" : "PERCENTAGE");
    const discountVal = Number(body.discountVal ?? body.discountPercent ?? body.discountFlat ?? 10);

    const coupon = await prisma.coupon.create({
      data: {
        code,
        discountType,
        discountVal,
        minSpend: Number(body.minSpend || 0),
        maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null,
        usageLimit: body.usageLimit ? Number(body.usageLimit) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        customerId: body.customerId || null,
        categoryId: body.categoryId || null,
        productId: body.productId || null,
        description: sanitizeText(body.description, 300) || null,
        isActive: body.isActive !== false,
      },
    });

    await logAdminActivity({ userId: user.id, action: "CREATE_COUPON", entityType: "Coupon", entityId: code, ipAddress: getClientIp(req) });
    return NextResponse.json({ coupon: formatCouponDto(coupon) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/coupons error:", err);
    return NextResponse.json({ error: "Failed to create coupon or code already exists." }, { status: 400 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireStaffPermission("coupons.manage");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const code = searchParams.get("code");
  const kind = searchParams.get("kind");

  if (kind === "campaign" && id) {
    await prisma.campaign.delete({ where: { id } });
    return NextResponse.json({ success: true });
  }

  if (id) await prisma.coupon.delete({ where: { id } });
  else if (code) await prisma.coupon.delete({ where: { code } });

  await logAdminActivity({ userId: user.id, action: "DELETE_COUPON", entityType: "Coupon", entityId: code || id, ipAddress: getClientIp(req) });
  return NextResponse.json({ success: true });
}
