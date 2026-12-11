"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal, ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { LuxurySectionHeader, LUXURY_EASE } from "./MotionPrimitives";

export default function ProductCatalog({ products, categories, onAddToCart, onQuickView }) {
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const { lang, t } = useLanguage();

  const categoryTranslationMap = {
    "All Products": lang === "bn" ? "সব পণ্য" : "All Pieces",
    "Electronics & Gadgets": lang === "bn" ? "ইলেকট্রনিক্স ও গ্যাজেট" : "Electronics & Gadgets",
    "Men's Fashion": lang === "bn" ? "পুরুষদের ফ্যাশন" : "Men's Fashion",
    "Women's Fashion": lang === "bn" ? "মহিলাদের ফ্যাশন" : "Women's Fashion",
    "Grocery & Organic": lang === "bn" ? "মুদি ও অর্গানিক" : "Grocery & Organic",
    "Home & Kitchen": lang === "bn" ? "গৃহস্থালি ও রান্নাঘর" : "Home & Kitchen",
    "Health & Beauty": lang === "bn" ? "স্বাস্থ্য ও রূপচর্চা" : "Health & Beauty",
    "Baby & Kids": lang === "bn" ? "শিশুদের খেলনা ও পণ্য" : "Baby & Kids"
  };

  let filtered = products.filter((p) => {
    const matchesCategory = activeCategory === "All Products" || p.category === activeCategory;
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.bengaliName && p.bengaliName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  if (sortBy === "price-low") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-high") {
    filtered = [...filtered].sort((a, b) => b.price - a.price);
  } else if (sortBy === "rating") {
    filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  }

  return (
    <section id="products" className="py-12 sm:py-24 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative space-y-6 sm:space-y-8">
      <LuxurySectionHeader
        eyebrow={t("featuredTitle")}
        title={t("allCatalogTitle")}
        subtitle={t("catalogSub")}
        rightElement={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
              <input
                type="text"
                placeholder={lang === "bn" ? "পণ্য খুঁজুন..." : "Filter collection..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-full bg-white border border-[#E6E2D8] text-xs font-medium focus:outline-none focus:border-[#0C0D10] transition-colors"
              />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto appearance-none bg-white border border-[#E6E2D8] px-4 py-2.5 pr-9 rounded-full text-xs font-semibold text-[#0C0D10] focus:outline-none focus:border-[#0C0D10] cursor-pointer"
              >
                <option value="default">{t("sortFeatured")}</option>
                <option value="price-low">{t("sortPriceLow")}</option>
                <option value="price-high">{t("sortPriceHigh")}</option>
                <option value="rating">{t("sortRating")}</option>
              </select>
              <SlidersHorizontal className="w-3.5 h-3.5 absolute right-3.5 top-1/2 -translate-y-1/2 text-[#6E6D68] pointer-events-none" />
            </div>
          </div>
        }
      />

      {/* Animated Category Filter Tabs with Framer Motion layoutId */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          const label = categoryTranslationMap[cat] || cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive ? "text-white" : "text-[#6E6D68] hover:text-brand-primary bg-white border border-[#E6E2D8]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="homeCatalogCategoryPill"
                  transition={{ duration: 0.3, ease: LUXURY_EASE }}
                  className="absolute inset-0 bg-brand-primary rounded-full z-0"
                />
              )}
              <span className="relative z-10">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-[#E6E2D8] p-8 space-y-3">
          <p className="text-sm font-bold text-[#0C0D10]">{t("noProductsFound")}</p>
          <p className="text-xs text-[#6E6D68]">{t("noProductsSub")}</p>
          <button
            onClick={() => {
              setActiveCategory("All Products");
              setSearchQuery("");
            }}
            className="px-5 py-2.5 rounded-full bg-brand-primary text-white text-xs font-semibold"
          >
            {t("resetFilters")}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-6">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onQuickView={onQuickView}
            />
          ))}
        </div>
      )}

      {/* Bottom Catalog Link */}
      <div className="text-center pt-4">
        <Link
          href="/products"
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm group"
        >
          <span>{t("viewFullCatalog")} ({products.length})</span>
          <ArrowRight className="w-4 h-4 text-brand-accentBright group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </section>
  );
}
