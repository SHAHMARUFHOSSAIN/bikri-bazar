import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { deletedAt: null },
      include: {
        parent: { select: { id: true, name: true, nameBn: true } },
        _count: { select: { products: { where: { deletedAt: null } } } },
      },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    });
    return NextResponse.json({ categories });
  } catch (err) {
    console.error("GET /api/categories error:", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("categories.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = sanitizeText(body.name || body.nameEn, 100);
    const nameBn = sanitizeText(body.nameBn || name, 100);
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || name) || `cat-${Date.now()}`;
    const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-3)}` : baseSlug;

    const category = await prisma.category.create({
      data: {
        name,
        nameBn,
        slug,
        parentId: body.parentId || null,
        image: body.image || null,
        icon: sanitizeText(body.icon, 50) || "ShoppingBag",
        color: sanitizeText(body.color, 80) || "from-slate-800 to-slate-600",
        countLabel: sanitizeText(body.countLabel || body.count, 80) || "নতুন কালেকশন",
        description: sanitizeText(body.description, 500) || null,
        seoTitle: sanitizeText(body.seoTitle, 160) || name,
        metaDescription: sanitizeText(body.metaDescription, 320) || null,
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });

    await logAdminActivity({
      userId: user.id,
      action: "CREATE_CATEGORY",
      entityType: "Category",
      entityId: category.id,
      details: { name },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error("POST /api/categories error:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("categories.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "Category ID is required." }, { status: 400 });

    const updated = await prisma.category.update({
      where: { id: body.id },
      data: {
        name: body.name !== undefined ? sanitizeText(body.name, 100) : undefined,
        nameBn: body.nameBn !== undefined ? sanitizeText(body.nameBn, 100) : undefined,
        parentId: body.parentId !== undefined ? body.parentId || null : undefined,
        image: body.image !== undefined ? body.image : undefined,
        icon: body.icon !== undefined ? sanitizeText(body.icon, 50) : undefined,
        color: body.color !== undefined ? sanitizeText(body.color, 80) : undefined,
        countLabel: (body.countLabel !== undefined || body.count !== undefined) ? sanitizeText(body.countLabel ?? body.count, 80) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
        seoTitle: body.seoTitle !== undefined ? sanitizeText(body.seoTitle, 160) : undefined,
        metaDescription: body.metaDescription !== undefined ? sanitizeText(body.metaDescription, 320) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    await logAdminActivity({
      userId: user.id,
      action: "UPDATE_CATEGORY",
      entityType: "Category",
      entityId: updated.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ category: updated });
  } catch (err) {
    console.error("PATCH /api/categories error:", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireStaffPermission("categories.manage");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  await prisma.category.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  await logAdminActivity({ userId: user.id, action: "DELETE_CATEGORY", entityType: "Category", entityId: id, ipAddress: getClientIp(req) });
  return NextResponse.json({ success: true });
}
