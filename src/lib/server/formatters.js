export function safeParseJson(str, fallback = null) {
  if (!str) return fallback;
  if (typeof str === "object") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export function roundMoney(amount) {
  return Math.round((Number(amount || 0) + Number.EPSILON) * 100) / 100;
}

/**
 * Formats a Prisma Product record into the shape expected by existing
 * storefront components while exposing full enterprise fields.
 */
export function formatProductDto(p) {
  if (!p) return null;
  const specs = safeParseJson(p.specificationsJson, {});
  const attrs = safeParseJson(p.attributesJson, {});
  const parsedGallery = safeParseJson(p.galleryJson, []);
  const gallery = Array.from(
    new Set(
      [p.image, p.secondaryImage, ...(Array.isArray(parsedGallery) ? parsedGallery : [])].filter(Boolean)
    )
  );
  const videos = Array.from(
    new Set(
      [p.videoUrl, ...(Array.isArray(attrs?.videos) ? attrs.videos : [])].filter(Boolean)
    )
  );

  return {
    id: p.id,
    sku: p.sku,
    barcode: p.barcode || "",
    slug: p.slug,
    name: p.name,
    bengaliName: p.bengaliName,
    category: p.category?.name || p.categoryName || "General",
    categoryId: p.categoryId,
    brandId: p.brandId,
    brandName: p.brand?.name || null,
    price: p.price,
    originalPrice: p.originalPrice,
    costPrice: p.costPrice,
    stock: p.stock,
    lowStockThreshold: p.lowStockThreshold,
    unit: p.unit,
    weightGrams: p.weightGrams,
    badge: p.badge || "",
    origin: p.origin || "",
    image: p.image,
    secondaryImage: p.secondaryImage || "",
    gallery,
    videoUrl: videos[0] || "",
    videos,
    shortDescription: p.shortDescription || "",
    description: p.description || "",
    specifications: specs,
    attributes: attrs,
    seoTitle: p.seoTitle || "",
    metaDescription: p.metaDescription || "",
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    salesCount: p.salesCount,
    status: p.status,
    isFeatured: p.isFeatured,
    isTrending: p.isTrending,
    isBestSeller: p.isBestSeller,
    isNew: p.isNew,
    inStock: p.stock > 0 && p.status === "PUBLISHED",
    variants: Array.isArray(p.variants) ? p.variants : [],
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
  };
}

/**
 * Formats a Prisma Order record into a backward-compatible DTO so both
 * existing TrackOrder/Account/Checkout slips and enterprise Admin views work.
 */
export function formatOrderDto(o) {
  if (!o) return null;
  const itemsText =
    Array.isArray(o.items) && o.items.length > 0
      ? o.items
          .map(
            (it) =>
              `${it.productName}${it.variantLabel ? ` [${it.variantLabel}]` : ""} (${it.quantity}x)`
          )
          .join(", ")
      : "";

  return {
    id: o.orderNumber,
    dbId: o.id,
    orderNumber: o.orderNumber,
    userId: o.userId,
    isGuest: o.isGuest,
    customerName: o.customerName,
    phone: o.customerPhone,
    customerPhone: o.customerPhone,
    customerEmail: o.customerEmail || "",
    division: o.division || "",
    district: o.district || "",
    address: o.address,
    notes: o.deliveryNotes || "",
    deliveryNotes: o.deliveryNotes || "",
    items: itemsText,
    orderItems: o.items || [],
    subtotal: o.subtotal,
    discount: o.discountAmount,
    discountAmount: o.discountAmount,
    taxAmount: o.taxAmount,
    deliveryFee: o.shippingFee,
    shippingFee: o.shippingFee,
    costOfGoods: o.costOfGoods,
    netProfit: o.netProfit,
    total: o.total,
    couponCode: o.couponCode || "",
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    status: o.status,
    courierPartner: o.courierPartner || "",
    trackingNumber: o.trackingNumber || "",
    consignmentId: o.consignmentId || "",
    source: o.source || "WEB",
    date: o.createdAt ? new Date(o.createdAt).toISOString().split("T")[0] : "",
    createdAt: o.createdAt,
    statusHistory: o.statusHistory || [],
    orderNotes: o.notes || [],
    transactions: o.transactions || [],
    refunds: o.refunds || [],
    shipments: o.shipments || [],
  };
}

export function formatCouponDto(c) {
  if (!c) return null;
  return {
    id: c.id,
    code: c.code,
    discountType: c.discountType,
    discountVal: c.discountVal,
    discountPercent: c.discountType === "PERCENTAGE" ? c.discountVal : null,
    discountFlat: c.discountType !== "PERCENTAGE" ? c.discountVal : null,
    minSpend: c.minSpend,
    maxDiscount: c.maxDiscount,
    usageLimit: c.usageLimit,
    usedCount: c.usedCount,
    expiresAt: c.expiresAt,
    customerId: c.customerId,
    categoryId: c.categoryId,
    productId: c.productId,
    description: c.description || "",
    isActive: c.isActive,
  };
}
