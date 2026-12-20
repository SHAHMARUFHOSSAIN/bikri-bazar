"use client";

import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import ProductCard from "./ProductCard";

export default function RecentlyViewedSection({ onAddToCart, onQuickView } = {}) {
  const { recentlyViewed } = useStore();
  const { lang } = useLanguage();

  if (!Array.isArray(recentlyViewed) || recentlyViewed.length === 0) return null;

  return (
    <section className="w-full bg-white py-10 sm:py-14 border-t border-[#e7e8eb]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#e7e8eb] pb-3">
          <h3 className="text-lg sm:text-2xl font-bold text-[#222222] tracking-tight">
            {lang === "bn" ? "সম্প্রতি দেখা পণ্য" : "Recently Viewed"}
          </h3>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6E6D68]">
            {recentlyViewed.length} {lang === "bn" ? "টি আইটেম" : "Items"}
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-5">
          {recentlyViewed.slice(0, 5).map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
