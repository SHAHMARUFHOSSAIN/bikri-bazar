"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Clock } from "lucide-react";
import ProductCard from "./ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { initialProducts } from "../lib/data";

export default function FeaturedCurations({
  products: propProducts,
  onAddToCart,
  onQuickView,
} = {}) {
  const { lang } = useLanguage();
  const [products, setProducts] = useState(
    Array.isArray(propProducts) && propProducts.length > 0
      ? propProducts
      : initialProducts
  );
  const [activeTab, setActiveTab] = useState("trending");
  const [timeLeft, setTimeLeft] = useState({ h: 5, m: 42, s: 18 });

  useEffect(() => {
    if (Array.isArray(propProducts) && propProducts.length > 0) {
      setProducts(propProducts);
    }
  }, [propProducts]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { h: prev.h - 1, m: 59, s: 59 };
        return { h: 11, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const trendingList = products.filter(
    (p) => p.isTrending || p.isBestSeller || p.badge === "Flash Deal"
  );
  const newList = products.filter((p) => p.isNew);
  const dealList = products.filter(
    (p) => Number(p.originalPrice) > Number(p.price)
  );

  const displayed = (
    activeTab === "new"
      ? newList.length > 0
        ? newList
        : products
      : activeTab === "deals"
      ? dealList.length > 0
        ? dealList
        : products
      : trendingList.length > 0
      ? trendingList
      : products
  ).slice(0, 10);

  const pad = (n) => String(n).padStart(2, "0");

  return (
    <section className="w-full bg-white py-10 sm:py-16 border-t border-[#f0f0f0]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8">
        {/* Centered Miona Editorial Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-10 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fb5300]">
            <Flame className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "সিজনাল হাইলাইটস" : "SEASONAL HIGHLIGHTS"}</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-bold text-black tracking-tight">
            {lang === "bn" ? "আপনার জন্য নতুন কালেকশন" : "New For You"}
          </h2>

          {/* Minimal Flash Countdown & Filter Tabs Row */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <div className="inline-flex items-center border border-[#e7e8eb] bg-[#f7f7f7] rounded-none">
              {[
                { key: "trending", en: "Trending", bn: "ট্রেন্ডিং" },
                { key: "new", en: "New Arrivals", bn: "নতুন পণ্য" },
                { key: "deals", en: "Flash Deals", bn: "ফ্ল্যাশ ডিল" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-none transition-colors ${
                    activeTab === tab.key
                      ? "bg-black text-white"
                      : "text-[#3f4045] hover:text-[#fb5300]"
                  }`}
                >
                  {lang === "bn" ? tab.bn : tab.en}
                </button>
              ))}
            </div>

            {/* Sharp 0px Countdown */}
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#222]">
              <Clock className="w-3.5 h-3.5 text-[#fb5300]" />
              <span className="uppercase tracking-wider text-[11px] text-[#6E6D68]">
                {lang === "bn" ? "অফার শেষ:" : "Ends in:"}
              </span>
              <div className="flex items-center gap-1">
                <span className="bg-black text-white px-2 py-1 text-[11px] font-bold rounded-none">
                  {pad(timeLeft.h)}h
                </span>
                <span>:</span>
                <span className="bg-black text-white px-2 py-1 text-[11px] font-bold rounded-none">
                  {pad(timeLeft.m)}m
                </span>
                <span>:</span>
                <span className="bg-[#fb5300] text-white px-2 py-1 text-[11px] font-bold rounded-none">
                  {pad(timeLeft.s)}s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Responsive Grid (2 cols mobile, 3 tablet, 4-5 desktop) */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
          {displayed.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          ))}
        </div>

        {/* Bottom Clean View All Link */}
        <div className="text-center mt-8 sm:mt-10">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 border border-black bg-white text-black hover:bg-[#fb5300] hover:border-[#fb5300] hover:text-white px-8 py-3 text-xs font-bold uppercase tracking-[0.16em] rounded-none transition-colors"
          >
            <span>{lang === "bn" ? "সব পণ্য দেখুন" : "View All Collection"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
