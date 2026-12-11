import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET() {
  try {
    const brands = await prisma.brand.findMany({
      where: { deletedAt: null },
      include: { _count: { select: { products: { where: { deletedAt: null } } } } },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ brands });
  } catch (err) {
    console.error("GET /api/brands error:", err);
    return NextResponse.json({ error: "Failed to load brands." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("brands.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = sanitizeText(body.name, 100);
    if (!name) return NextResponse.json({ error: "Brand name is required." }, { status: 400 });

    const slug = slugify(body.slug || name) || `brand-${Date.now()}`;
    const brand = await prisma.brand.create({
      data: {
        name,
        slug,
        logo: body.logo || null,
        description: sanitizeText(body.description, 500) || null,
        categoryTag: sanitizeText(body.categoryTag, 80) || null,
        sortOrder: Number(body.sortOrder || 0),
        isActive: body.isActive !== false,
      },
    });

    await logAdminActivity({ userId: user.id, action: "CREATE_BRAND", entityType: "Brand", entityId: brand.id, ipAddress: getClientIp(req) });
    return NextResponse.json({ brand }, { status: 201 });
  } catch (err) {
    console.error("POST /api/brands error:", err);
    return NextResponse.json({ error: "Brand already exists or failed." }, { status: 400 });
  }
}

export async function PATCH(req) {
  const { user, errorResponse } = await requireStaffPermission("brands.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "Brand ID required." }, { status: 400 });

    const brand = await prisma.brand.update({
      where: { id: body.id },
      data: {
        name: body.name !== undefined ? sanitizeText(body.name, 100) : undefined,
        logo: body.logo !== undefined ? body.logo : undefined,
        description: body.description !== undefined ? sanitizeText(body.description, 500) : undefined,
        categoryTag: body.categoryTag !== undefined ? sanitizeText(body.categoryTag, 80) : undefined,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
        sortOrder: body.sortOrder !== undefined ? Number(body.sortOrder) : undefined,
      },
    });
    return NextResponse.json({ brand });
  } catch (err) {
    console.error("PATCH /api/brands error:", err);
    return NextResponse.json({ error: "Failed to update brand." }, { status: 500 });
  }
}

export async function DELETE(req) {
  const { user, errorResponse } = await requireStaffPermission("brands.manage");
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

  await prisma.brand.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  return NextResponse.json({ success: true });
}
