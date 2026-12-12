"use client";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import ProductCard from "./ProductCard";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { LuxurySectionHeader } from "./MotionPrimitives";

export default function RecentlyViewedSection() {
  const { recentlyViewed } = useStore();
  const { lang } = useLanguage();

  if (!recentlyViewed || recentlyViewed.length === 0) return null;

  return (
    <section className="w-full overflow-x-clip py-12 sm:py-16 bg-[#FAF9F6] border-t border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 min-w-0">
        <LuxurySectionHeader
          eyebrow={lang === "bn" ? "আপনার ব্রাউজিং ইতিহাস" : "YOUR BROWSING HISTORY"}
          title={lang === "bn" ? "সম্প্রতি দেখা পণ্যসমূহ" : "Recently Viewed Pieces"}
          rightElement={
            <Link
              href="/products"
              className="text-[13px] font-semibold text-brand-primary hover:text-brand-accent flex items-center gap-1 group transition-colors"
            >
              <span>{lang === "bn" ? "আরও পণ্য খুঁজুন" : "Browse Collection"}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          }
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {recentlyViewed.slice(0, 6).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
