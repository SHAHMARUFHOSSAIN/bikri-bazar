import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  const { errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    orderBy: { createdAt: "desc" },
  });

  const headers = ["id", "sku", "name", "bengaliName", "categoryName", "price", "originalPrice", "costPrice", "stock", "status"];
  const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [
    headers.join(","),
    ...products.map((p) => headers.map((h) => escapeCsv(p[h])).join(",")),
  ];

  return new NextResponse(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bikri-bazar-products-${Date.now()}.csv"`,
    },
  });
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();

    // Bulk import rows
    if (body.action === "import" && Array.isArray(body.items)) {
      let imported = 0;
      for (const item of body.items.slice(0, 200)) {
        const name = sanitizeText(item.name, 200);
        const price = Number(item.price || 0);
        if (!name || price <= 0) continue;
        const sku = sanitizeText(item.sku, 80) || `BB-IMP-${Date.now().toString().slice(-5)}-${imported}`;
        const slug = `${slugify(name)}-${sku.toLowerCase()}`;
        await prisma.product.upsert({
          where: { sku },
          update: {
            name,
            bengaliName: sanitizeText(item.bengaliName || name, 200),
            price,
            costPrice: Number(item.costPrice || 0),
            stock: Math.max(0, Number(item.stock || 0)),
          },
          create: {
            sku,
            slug,
            name,
            bengaliName: sanitizeText(item.bengaliName || name, 200),
            categoryName: sanitizeText(item.categoryName || item.category || "Electronics & Gadgets", 120),
            price,
            originalPrice: item.originalPrice ? Number(item.originalPrice) : null,
            costPrice: Number(item.costPrice || 0),
            stock: Math.max(0, Number(item.stock || 20)),
            image: item.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80",
            status: item.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
          },
        });
        imported += 1;
      }

      await logAdminActivity({
        userId: user.id,
        action: "BULK_IMPORT_PRODUCTS",
        entityType: "Product",
        details: { imported },
        ipAddress: getClientIp(req),
      });

      return NextResponse.json({ imported });
    }

    // Bulk edit / publish / draft / delete
    const ids = Array.isArray(body.ids) ? body.ids : [];
    if (ids.length === 0) {
      return NextResponse.json({ error: "No product IDs selected." }, { status: 400 });
    }

    if (body.action === "publish") {
      await prisma.product.updateMany({ where: { id: { in: ids } }, data: { status: "PUBLISHED" } });
    } else if (body.action === "draft") {
      await prisma.product.updateMany({ where: { id: { in: ids } }, data: { status: "DRAFT" } });
    } else if (body.action === "delete") {
      await prisma.product.updateMany({ where: { id: { in: ids } }, data: { deletedAt: new Date() } });
    } else if (body.action === "adjust_price" && body.percentDelta) {
      const factor = 1 + Number(body.percentDelta) / 100;
      const targets = await prisma.product.findMany({ where: { id: { in: ids } } });
      await prisma.$transaction(
        targets.map((p) =>
          prisma.product.update({
            where: { id: p.id },
            data: { price: Math.max(1, Math.round(p.price * factor)) },
          })
        )
      );
    }

    await logAdminActivity({
      userId: user.id,
      action: `BULK_${String(body.action || "EDIT").toUpperCase()}`,
      entityType: "Product",
      details: { count: ids.length },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true, count: ids.length });
  } catch (err) {
    console.error("Bulk products error:", err);
    return NextResponse.json({ error: "Bulk operation failed." }, { status: 500 });
  }
}
