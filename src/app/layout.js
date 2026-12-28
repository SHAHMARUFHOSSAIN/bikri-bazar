import "./globals.css";
import Providers from "../components/Providers";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bikribazar.com";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#111111",
};

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Bikri Bazar | বিক্রি বাজার — Curated Multi-Category Marketplace Bangladesh",
  description:
    "বিক্রি বাজার (Bikri Bazar) - ইলেকট্রনিক্স, পুরুষ ও নারীদের ফ্যাশন, অর্গানিক গ্রোসারি, কিচেন ও গ্যাজেট সামগ্রীর বিশ্বস্ত অনলাইন মার্কেটপ্লেস। ক্যাশ অন ডেলিভারি সারা বাংলাদেশে।",
  keywords:
    "Bikri Bazar, বিক্রি বাজার, bikribazar.com, Online Shopping BD, Ecommerce Bangladesh, Electronics, Fashion, Grocery, Cash on Delivery",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon", type: "image/png", sizes: "192x192" },
    ],
    shortcut: ["/icon"],
    apple: [{ url: "/apple-icon", type: "image/png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Bikri Bazar | বিক্রি বাজার - সবার জন্য সেরা কেনাকাটা",
    description:
      "সব ক্যাটাগরির পণ্য এক ঠিকানায়! ক্যাশ অন ডেলিভারি এবং দ্রুততম হোম ডেলিভারির নিশ্চয়তা।",
    url: SITE_URL,
    siteName: "Bikri Bazar",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bikri Bazar | বিক্রি বাজার",
    description: "Trusted online shopping marketplace in Bangladesh with nationwide Cash on Delivery.",
  },
  ...(process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION
    ? {
        other: {
          "facebook-domain-verification": process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION,
        },
      }
    : {}),
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Bikri Bazar",
      alternateName: "বিক্রি বাজার",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon`,
        width: 192,
        height: 192,
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Bikri Bazar",
      alternateName: "বিক্রি বাজার",
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/products?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-white text-[#222222] antialiased overflow-x-clip selection:bg-[#fb5300] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
