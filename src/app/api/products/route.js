import { NextResponse } from "next/server";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission, getSessionUser } from "@/lib/server/auth";
import { formatProductDto } from "@/lib/server/formatters";
import { sanitizeText, slugify, logAdminActivity, getClientIp } from "@/lib/server/security";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const search = sanitizeText(searchParams.get("q") || "", 120);
    const category = sanitizeText(searchParams.get("category") || "", 120);
    const brandId = sanitizeText(searchParams.get("brandId") || "", 60);
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const minRating = Number(searchParams.get("minRating") || 0);
    const inStockOnly = searchParams.get("inStock") === "true";
    const onSaleOnly = searchParams.get("onSale") === "true";
    const statusParam = searchParams.get("status") || "PUBLISHED";
    const sort = searchParams.get("sort") || "featured";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 100)));

    // Only authenticated staff can view DRAFT or ALL products
    const user = await getSessionUser();
    const isStaff = user && user.userType !== "CUSTOMER";
    const where = {
      deletedAt: null,
      ...(isStaff && statusParam === "ALL" ? {} : { status: isStaff ? statusParam : "PUBLISHED" }),
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { bengaliName: { contains: search } },
        { sku: { contains: search } },
        { barcode: { contains: search } },
        { categoryName: { contains: search } },
      ];
    }

    if (category && category !== "All Products" && category !== "All") {
      where.categoryName = category;
    }

    if (brandId) where.brandId = brandId;
    if (minPrice > 0 || maxPrice > 0) {
      where.price = {
        ...(minPrice > 0 ? { gte: minPrice } : {}),
        ...(maxPrice > 0 ? { lte: maxPrice } : {}),
      };
    }
    if (minRating > 0) where.rating = { gte: minRating };
    if (inStockOnly) where.stock = { gt: 0 };
    if (onSaleOnly) where.originalPrice = { not: null };

    let orderBy = [{ isFeatured: "desc" }, { createdAt: "desc" }];
    if (sort === "price_asc") orderBy = [{ price: "asc" }];
    else if (sort === "price_desc") orderBy = [{ price: "desc" }];
    else if (sort === "rating") orderBy = [{ rating: "desc" }];
    else if (sort === "newest") orderBy = [{ createdAt: "desc" }];
    else if (sort === "bestselling") orderBy = [{ salesCount: "desc" }];

    const [rows, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          brand: true,
          variants: { where: { isActive: true } },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products: rows.map(formatProductDto),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}

export async function POST(req) {
  const { user, errorResponse } = await requireStaffPermission("products.manage");
  if (errorResponse) return errorResponse;

  try {
    const body = await req.json();
    const name = sanitizeText(body.name, 200);
    const bengaliName = sanitizeText(body.bengaliName || body.name, 200);
    const categoryName = sanitizeText(body.category || body.categoryName || "Electronics & Gadgets", 120);
    const price = Number(body.price);
    const originalPrice = body.originalPrice ? Number(body.originalPrice) : null;
    const costPrice = Number(body.costPrice || 0);
    const stock = Math.max(0, Math.floor(Number(body.stock || 0)));

    if (!name || Number.isNaN(price) || price <= 0) {
      return NextResponse.json({ error: "Valid product name and sale price are required." }, { status: 400 });
    }

    const sku = sanitizeText(body.sku, 80) || `BB-${Date.now().toString().slice(-6)}`;
    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) {
      return NextResponse.json(
        { error: `SKU "${sku}" is already used by another product. Leave SKU blank for auto-generation or use a unique SKU.` },
        { status: 400 }
      );
    }

    const baseSlug = slugify(body.slug || name) || `product-${Date.now()}`;
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const categoryRecord = await prisma.category.findFirst({
      where: { OR: [{ id: body.categoryId || "" }, { name: categoryName }] },
    });

    const primaryImg = String(body.image || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80");
    const secImg = body.secondaryImage ? String(body.secondaryImage) : null;
    const extraGallery = Array.isArray(body.gallery)
      ? Array.from(new Set(body.gallery.filter((g) => typeof g === "string" && g.trim() && g !== primaryImg && g !== secImg))).slice(0, 12)
      : [];
    const videoList = Array.from(
      new Set(
        [
          ...(Array.isArray(body.videos) ? body.videos : []),
          body.videoUrl,
        ]
          .map((v) => sanitizeText(v, 1500))
          .filter(Boolean)
      )
    ).slice(0, 6);
    const attrsObj = {
      ...(body.attributes && typeof body.attributes === "object" ? body.attributes : {}),
      videos: videoList,
    };

    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          sku,
          barcode: sanitizeText(body.barcode, 80) || null,
          slug,
          name,
          bengaliName,
          categoryId: categoryRecord?.id || null,
          categoryName: categoryRecord?.name || categoryName,
          brandId: body.brandId || null,
          price,
          originalPrice,
          costPrice,
          stock,
          lowStockThreshold: Math.max(1, Number(body.lowStockThreshold || 10)),
          unit: sanitizeText(body.unit, 80) || "1 Unit",
          weightGrams: Math.max(50, Number(body.weightGrams || 500)),
          badge: sanitizeText(body.badge, 60) || null,
          origin: sanitizeText(body.origin, 120) || null,
          image: primaryImg,
          secondaryImage: secImg,
          galleryJson: JSON.stringify(extraGallery),
          videoUrl: videoList[0] || null,
          shortDescription: sanitizeText(body.shortDescription, 500) || null,
          description: sanitizeText(body.description, 5000) || null,
          specificationsJson: JSON.stringify(body.specifications || {}),
          attributesJson: JSON.stringify(attrsObj),
          seoTitle: sanitizeText(body.seoTitle, 160) || name,
          metaDescription: sanitizeText(body.metaDescription, 320) || null,
          status: body.status === "DRAFT" ? "DRAFT" : "PUBLISHED",
          isFeatured: Boolean(body.isFeatured),
          isTrending: Boolean(body.isTrending),
          isBestSeller: Boolean(body.isBestSeller),
          isNew: body.isNew !== false,
          inStock: stock > 0,
        },
        include: { category: true, brand: true, variants: true },
      });

      // Create variants if supplied
      if (Array.isArray(body.variants) && body.variants.length > 0) {
        for (let idx = 0; idx < body.variants.length; idx++) {
          const v = body.variants[idx];
          await tx.productVariant.create({
            data: {
              productId: product.id,
              sku: sanitizeText(v.sku, 80) || `${sku}-V${idx + 1}`,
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

      // Sync default warehouse stock + movement log
      const defaultWh = await tx.warehouse.findFirst({ where: { isDefault: true } });
      if (defaultWh) {
        await tx.warehouseStock.upsert({
          where: { warehouseId_productId: { warehouseId: defaultWh.id, productId: product.id } },
          update: { quantity: stock },
          create: { warehouseId: defaultWh.id, productId: product.id, quantity: stock },
        });
      }

      if (stock > 0) {
        await tx.stockMovement.create({
          data: {
            productId: product.id,
            warehouseId: defaultWh?.id || null,
            type: "STOCK_IN",
            quantityDelta: stock,
            previousStock: 0,
            newStock: stock,
            referenceType: "PRODUCT_CREATE",
            referenceId: product.id,
            reason: "Initial stock on product creation",
            createdById: user.id,
          },
        });
      }

      return product;
    });

    await logAdminActivity({
      userId: user.id,
      action: "CREATE_PRODUCT",
      entityType: "Product",
      entityId: created.id,
      details: { name: created.name, sku: created.sku, price: created.price },
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ product: formatProductDto(created) }, { status: 201 });
  } catch (err) {
    console.error("POST /api/products error:", err);
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Duplicate SKU or slug detected. Please use a unique SKU/title." }, { status: 400 });
    }
    return NextResponse.json({ error: err?.message || "Failed to create product." }, { status: 500 });
  }
}
