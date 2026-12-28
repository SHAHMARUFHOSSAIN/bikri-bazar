export default function robots() {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://bikribazar.com";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/icon", "/apple-icon", "/opengraph-image", "/api/uploads/"],
        disallow: ["/admin", "/api/auth", "/api/admin", "/api/analytics", "/api/roles"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
