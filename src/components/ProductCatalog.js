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
  const [showAllHome, setShowAllHome] = useState(false);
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

  const isFilteredView = activeCategory !== "All Products" || searchQuery.trim() !== "" || sortBy !== "default";
  const initialLimit = 10;
  const visibleProducts = showAllHome || isFilteredView ? filtered : filtered.slice(0, initialLimit);
  const hasMoreToShow = !showAllHome && !isFilteredView && filtered.length > initialLimit;

  return (
    <section id="products" className="w-full py-10 sm:py-16 overflow-x-clip relative">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5 sm:space-y-7 min-w-0">
        <LuxurySectionHeader
          eyebrow={t("featuredTitle")}
          title={t("allCatalogTitle")}
          subtitle={t("catalogSub")}
          rightElement={
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full md:w-auto">
              <div className="relative flex-1 sm:w-56">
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
        <div className="w-full max-w-full min-w-0 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const label = categoryTranslationMap[cat] || cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`relative shrink-0 px-3.5 sm:px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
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

        {/* Product Grid: Compact 2-col mobile, 3-col sm, 4-col lg, 5-col xl */}
        {visibleProducts.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-3xl border border-[#E6E2D8] p-6 sm:p-8 space-y-3">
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
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 lg:gap-5">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        )}

        {/* Bottom Catalog Controls */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {hasMoreToShow && (
            <button
              type="button"
              onClick={() => setShowAllHome(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#E6E2D8] hover:border-brand-primary text-brand-primary font-semibold text-xs sm:text-sm transition-all shadow-2xs"
            >
              <span>
                {lang === "bn"
                  ? `আরও পণ্য দেখুন (+${filtered.length - initialLimit})`
                  : `Show More (+${filtered.length - initialLimit})`}
              </span>
            </button>
          )}
          <Link
            href="/products"
            className="inline-flex items-center gap-2.5 px-7 py-3 sm:py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-xs sm:text-sm transition-all shadow-sm group"
          >
            <span>{t("viewFullCatalog")} ({products.length})</span>
            <ArrowRight className="w-4 h-4 text-brand-accentBright group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
