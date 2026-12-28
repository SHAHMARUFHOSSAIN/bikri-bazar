import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { formatProductDto } from "@/lib/server/formatters";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(_req, { params }) {
  try {
    const idOrSlug = params?.id;
    const product = await prisma.product.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: true,
        brand: true,
        variants: { where: { isActive: true } },
        reviews: {
          where: { status: "APPROVED" },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({
      product: formatProductDto(product),
      reviews: product.reviews,
    });
  } catch (err) {
    console.error("GET /api/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to fetch product." }, { status: 500 });
  }
}

export async function PATCH(req, { params }) {
  const { user, errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  try {
    const existing = await prisma.product.findUnique({ where: { id: params.id } });
    if (!existing || existing.deletedAt) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = await req.json();
    const nextStock = body.stock !== undefined ? Math.max(0, Math.floor(Number(body.stock))) : existing.stock;

    let categoryId = existing.categoryId;
    let categoryName = existing.categoryName;
    if (body.category || body.categoryId) {
      const cat = await prisma.category.findFirst({
        where: { OR: [{ id: body.categoryId || "" }, { name: body.category || "" }] },
      });
      if (cat) {
        categoryId = cat.id;
        categoryName = cat.name;
      } else if (body.category) {
        categoryName = sanitizeText(body.category, 120);
      }
    }

    const nextPrimaryImg = body.image !== undefined ? String(body.image) : existing.image;
    const nextSecImg = body.secondaryImage !== undefined ? String(body.secondaryImage) : existing.secondaryImage;
    const nextGalleryJson =
      body.gallery !== undefined
        ? JSON.stringify(
            Array.isArray(body.gallery)
              ? Array.from(
                  new Set(
                    body.gallery.filter(
                      (g) => typeof g === "string" && g.trim() && g !== nextPrimaryImg && g !== nextSecImg
                    )
                  )
                ).slice(0, 12)
              : []
          )
        : existing.galleryJson;

    let nextVideoUrl = body.videoUrl !== undefined ? sanitizeText(body.videoUrl, 1500) || null : existing.videoUrl;
    let nextAttrsJson = existing.attributesJson;
    if (body.videos !== undefined || body.videoUrl !== undefined) {
      let existingAttrs = {};
      try {
        existingAttrs = existing.attributesJson ? JSON.parse(existing.attributesJson) : {};
      } catch {}
      const videoList = Array.from(
        new Set(
          [
            ...(Array.isArray(body.videos) ? body.videos : []),
            ...(body.videoUrl !== undefined ? [body.videoUrl] : [existing.videoUrl]),
          ]
            .map((v) => sanitizeText(v, 1500))
            .filter(Boolean)
        )
      ).slice(0, 6);
      nextVideoUrl = videoList[0] || null;
      nextAttrsJson = JSON.stringify({
        ...(existingAttrs && typeof existingAttrs === "object" ? existingAttrs : {}),
        ...(body.attributes && typeof body.attributes === "object" ? body.attributes : {}),
        videos: videoList,
      });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const prod = await tx.product.update({
        where: { id: existing.id },
        data: {
          name: body.name !== undefined ? sanitizeText(body.name, 200) : existing.name,
          bengaliName: body.bengaliName !== undefined ? sanitizeText(body.bengaliName, 200) : existing.bengaliName,
          sku: body.sku !== undefined ? sanitizeText(body.sku, 80) : existing.sku,
          barcode: body.barcode !== undefined ? sanitizeText(body.barcode, 80) || null : existing.barcode,
          categoryId,
          categoryName,
          brandId: body.brandId !== undefined ? body.brandId || null : existing.brandId,
          price: body.price !== undefined ? Number(body.price) : existing.price,
          originalPrice: body.originalPrice !== undefined ? (body.originalPrice ? Number(body.originalPrice) : null) : existing.originalPrice,
          costPrice: body.costPrice !== undefined ? Number(body.costPrice) : existing.costPrice,
          stock: nextStock,
          lowStockThreshold: body.lowStockThreshold !== undefined ? Number(body.lowStockThreshold) : existing.lowStockThreshold,
          unit: body.unit !== undefined ? sanitizeText(body.unit, 80) : existing.unit,
          weightGrams: body.weightGrams !== undefined ? Number(body.weightGrams) : existing.weightGrams,
          badge: body.badge !== undefined ? sanitizeText(body.badge, 60) : existing.badge,
          origin: body.origin !== undefined ? sanitizeText(body.origin, 120) : existing.origin,
          image: nextPrimaryImg,
          secondaryImage: nextSecImg,
          galleryJson: nextGalleryJson,
          videoUrl: nextVideoUrl,
          attributesJson: nextAttrsJson,
          shortDescription: body.shortDescription !== undefined ? sanitizeText(body.shortDescription, 500) : existing.shortDescription,
          description: body.description !== undefined ? sanitizeText(body.description, 5000) : existing.description,
          specificationsJson: body.specifications !== undefined ? JSON.stringify(body.specifications) : existing.specificationsJson,
          seoTitle: body.seoTitle !== undefined ? sanitizeText(body.seoTitle, 160) : existing.seoTitle,
          metaDescription: body.metaDescription !== undefined ? sanitizeText(body.metaDescription, 320) : existing.metaDescription,
          status: body.status !== undefined ? (body.status === "DRAFT" ? "DRAFT" : "PUBLISHED") : existing.status,
          isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : existing.isFeatured,
          isTrending: body.isTrending !== undefined ? Boolean(body.isTrending) : existing.isTrending,
          isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
          isNew: body.isNew !== undefined ? Boolean(body.isNew) : existing.isNew,
          inStock: nextStock > 0,
        },
        include: { category: true, brand: true, variants: true },
      });

      if (nextStock !== existing.stock) {
        await tx.stockMovement.create({
          data: {
            productId: existing.id,
            type: "ADJUSTMENT",
            quantityDelta: nextStock - existing.stock,
            previousStock: existing.stock,
            newStock: nextStock,
            referenceType: "ADMIN_PRODUCT_EDIT",
            referenceId: existing.id,
            reason: body.stockReason || "Manual admin adjustment",
            createdById: user.id,
          },
        });
      }

      if (Array.isArray(body.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: existing.id } });
        const usedSkus = new Set();
        for (let idx = 0; idx < body.variants.length; idx++) {
          const v = body.variants[idx];
          let vSku = sanitizeText(v.sku, 80) || `${prod.sku}-V${idx + 1}`;
          if (usedSkus.has(vSku)) vSku = `${vSku}-${idx + 1}`;
          usedSkus.add(vSku);
          await tx.productVariant.create({
            data: {
              productId: existing.id,
              sku: vSku,
              color: sanitizeText(v.color, 50) || null,
              colorHex: sanitizeText(v.colorHex, 20) || null,
              size: sanitizeText(v.size, 30) || null,
              attributeLabel: sanitizeText(v.attributeLabel, 80) || null,
              priceOverride: v.priceOverride ? Number(v.priceOverride) : null,
              stock: Math.max(0, Number(v.stock || 0)),
              image: v.image || null,
            },
          });
        }
      }

      return prod;
    });

    await logAdminActivity({
      userId: user.id,
      action: "UPDATE_PRODUCT",
      entityType: "Product",
      entityId: updated.id,
      details: { name: updated.name, stock: nextStock, price: updated.price },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ product: formatProductDto(updated) });
  } catch (err) {
    console.error("PATCH /api/products/[id] error:", err);
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Duplicate SKU or Slug detected. Change SKU and retry." }, { status: 400 });
    }
    return NextResponse.json({ error: err?.message || "Failed to update product." }, { status: 500 });
  }
}

// POST /api/products/[id] => Duplicate product
export async function POST(req, { params }) {
  const { user, errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  try {
    const source = await prisma.product.findUnique({ where: { id: params.id } });
    if (!source || source.deletedAt) {
      return NextResponse.json({ error: "Source product not found." }, { status: 404 });
    }

    const suffix = Date.now().toString().slice(-4);
    const dup = await prisma.product.create({
      data: {
        sku: `${source.sku}-COPY-${suffix}`,
        slug: `${slugify(source.slug)}-copy-${suffix}`,
        name: `${source.name} (Copy)`,
        bengaliName: `${source.bengaliName} (কপি)`,
        categoryId: source.categoryId,
        categoryName: source.categoryName,
        brandId: source.brandId,
        price: source.price,
        originalPrice: source.originalPrice,
        costPrice: source.costPrice,
        stock: source.stock,
        unit: source.unit,
        weightGrams: source.weightGrams,
        badge: source.badge,
        origin: source.origin,
        image: source.image,
        secondaryImage: source.secondaryImage,
        galleryJson: source.galleryJson,
        shortDescription: source.shortDescription,
        description: source.description,
        specificationsJson: source.specificationsJson,
        status: "DRAFT",
      },
      include: { category: true, brand: true, variants: true },
    });

    await logAdminActivity({
      userId: user.id,
      action: "DUPLICATE_PRODUCT",
      entityType: "Product",
      entityId: dup.id,
      details: { sourceId: source.id },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ product: formatProductDto(dup) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products/[id] duplicate error:", err);
    return NextResponse.json({ error: "Failed to duplicate product." }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  const { user, errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  try {
    await prisma.product.update({
      where: { id: params.id },
      data: { deletedAt: new Date(), status: "DRAFT" },
    });

    await logAdminActivity({
      userId: user.id,
      action: "DELETE_PRODUCT",
      entityType: "Product",
      entityId: params.id,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/products/[id] error:", err);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}
