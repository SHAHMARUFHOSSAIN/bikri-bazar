import prisma from "@/lib/server/prisma";

export const dynamic = "force-dynamic";

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET(req) {
  try {
    const host = req.headers.get("host") || "localhost:3000";
    const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || `${proto}://${host}`).replace(/\/+$/, "");

    const [settings, products] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: 1 } }),
      prisma.product.findMany({
        where: { deletedAt: null, status: "PUBLISHED" },
        include: { brand: true, category: true },
        orderBy: { updatedAt: "desc" },
        take: 1000,
      }),
    ]);

    const storeTitle = escapeXml(settings?.siteName || "Bikri Bazar");
    const storeDesc = escapeXml(settings?.tagline || "Online Shopping Bangladesh");

    const itemsXml = products
      .map((p) => {
        const productUrl = `${baseUrl}/products/${encodeURIComponent(p.slug || p.id)}`;
        const rawImage = String(p.image || "");
        const imageLink = rawImage.startsWith("http")
          ? rawImage
          : rawImage.startsWith("/")
          ? `${baseUrl}${rawImage}`
          : `${baseUrl}/icon.svg`;

        const hasSale = p.originalPrice && p.originalPrice > p.price;
        const regularPrice = hasSale ? p.originalPrice : p.price;
        const salePrice = hasSale ? p.price : null;
        const availability = p.stock > 0 && p.inStock !== false ? "in stock" : "out of stock";
        const brandName = p.brand?.name || settings?.siteName || "Bikri Bazar";

        return `    <item>
      <g:id>${escapeXml(p.sku || p.id)}</g:id>
      <g:title>${escapeXml(p.name)}</g:title>
      <g:description>${escapeXml(p.shortDescription || p.description || p.bengaliName || p.name)}</g:description>
      <g:link>${escapeXml(productUrl)}</g:link>
      <g:image_link>${escapeXml(imageLink)}</g:image_link>
      <g:brand>${escapeXml(brandName)}</g:brand>
      <g:condition>new</g:condition>
      <g:availability>${availability}</g:availability>
      <g:price>${Number(regularPrice).toFixed(2)} BDT</g:price>
${salePrice ? `      <g:sale_price>${Number(salePrice).toFixed(2)} BDT</g:sale_price>\n` : ""}      <g:product_type>${escapeXml(p.category?.name || p.categoryName || "General")}</g:product_type>
    </item>`;
      })
      .join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${storeTitle}</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>${storeDesc}</description>
${itemsXml}
  </channel>
</rss>`;

    return new Response(xml, {
      status: 200,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("GET /api/products/feed error:", err);
    return new Response("<rss version=\"2.0\"><channel></channel></rss>", {
      status: 500,
      headers: { "Content-Type": "application/xml; charset=utf-8" },
    });
  }
}
