import "./globals.css";
import Providers from "../components/Providers";

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0C0D10",
};

export const metadata = {
  title: "Bikri Bazar | বিক্রি বাজার — Luxury Multi-Category Marketplace",
  description: "বিক্রি বাজার (Bikri Bazar) - ইলেকট্রনিক্স, পুরুষ ও নারীদের ফ্যাশন, অর্গানিক গ্রোসারি, কিচেন ও গ্যাজেট সামগ্রীর বিশ্বস্ত অনলাইন মার্কেটপ্লেস। ক্যাশ অন ডেলিভারি সারা বাংলাদেশে।",
  keywords: "Bikri Bazar, বিক্রি বাজার, Online Shopping BD, Ecommerce Bangladesh, Electronics, Fashion, Grocery, Cash on Delivery",
  openGraph: {
    title: "Bikri Bazar | বিক্রি বাজার - সবার জন্য সেরা কেনাকাটা",
    description: "সব ক্যাটাগরির পণ্য এক ঠিকানায়! ক্যাশ অন ডেলিভারি এবং দ্রুততম হোম ডেলিভারির নিশ্চয়তা।",
    type: "website",
  },
  ...(process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION
    ? {
        other: {
          "facebook-domain-verification": process.env.NEXT_PUBLIC_FB_DOMAIN_VERIFICATION,
        },
      }
    : {}),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="bg-[#FAF9F6] text-[#0C0D10] antialiased overflow-x-clip selection:bg-[#0C0D10] selection:text-[#FAF9F6]">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
