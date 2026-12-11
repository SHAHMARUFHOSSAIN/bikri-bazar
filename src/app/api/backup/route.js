import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("settings.manage");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    if (searchParams.get("health") === "true") {
      await prisma.$queryRaw`SELECT 1`;
      const [productsCount, ordersCount, usersCount] = await Promise.all([
        prisma.product.count(),
        prisma.order.count(),
        prisma.user.count(),
      ]);
      return NextResponse.json({
        status: "healthy",
        database: "MySQL Connected",
        counts: { products: productsCount, orders: ordersCount, users: usersCount },
        timestamp: new Date().toISOString(),
      });
    }

    const [siteSettings, categories, brands, products, coupons, banners, pages, faqs] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.category.findMany(),
      prisma.brand.findMany(),
      prisma.product.findMany({ include: { variants: true } }),
      prisma.coupon.findMany(),
      prisma.heroBanner.findMany(),
      prisma.cmsPage.findMany(),
      prisma.faqItem.findMany(),
    ]);

    const snapshot = {
      exportedAt: new Date().toISOString(),
      version: "bikri-bazar-mysql-v1",
      siteSettings,
      categories,
      brands,
      products,
      coupons,
      banners,
      pages,
      faqs,
    };

    return new NextResponse(JSON.stringify(snapshot, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="bikri-bazar-backup-${Date.now()}.json"`,
      },
    });
  } catch (err) {
    console.error("Backup/Health error:", err);
    return NextResponse.json({ status: "unhealthy", error: err?.message }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("settings.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    if (body.siteSettings) {
      const { id, updatedAt, ...settingsData } = body.siteSettings;
      await prisma.siteSettings.upsert({
        where: { id: 1 },
        update: settingsData,
        create: { id: 1, ...settingsData },
      });
    }

    await logAdminActivity({
      userId: user.id,
      action: "RESTORE_BACKUP_SETTINGS",
      entityType: "System",
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Restore backup error:", err);
    return NextResponse.json({ error: "Backup restore failed." }, { status: 500 });
  }
}
