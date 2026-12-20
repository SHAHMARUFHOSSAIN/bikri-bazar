"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, ArrowRight, X } from "lucide-react";
import ProductCard from "./ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { initialProducts, categories as defaultCategories } from "../lib/data";

export default function ProductCatalog({
  products: propProducts,
  selectedCategory: propSelectedCategory,
  onSelectCategory,
  searchQuery: propSearchQuery,
  onSearchChange,
  onAddToCart,
  onQuickView,
} = {}) {
  const { lang } = useLanguage();
  const { categoriesList, categoryMetaList } = useCMS();

  const [localProducts, setLocalProducts] = useState(
    Array.isArray(propProducts) && propProducts.length > 0
      ? propProducts
      : initialProducts
  );
  const [localCategory, setLocalCategory] = useState("All Products");
  const [localSearch, setLocalSearch] = useState("");
  const [sortBy, setSortBy] = useState("featured");
  const [priceRange, setPriceRange] = useState("all");
  const [visibleCount, setVisibleCount] = useState(15);

  useEffect(() => {
    if (Array.isArray(propProducts) && propProducts.length > 0) {
      setLocalProducts(propProducts);
    }
  }, [propProducts]);

  const activeCategory =
    propSelectedCategory !== undefined ? propSelectedCategory : localCategory;
  const activeSearch =
    propSearchQuery !== undefined ? propSearchQuery : localSearch;

  const setCategory = (cat) => {
    if (onSelectCategory) onSelectCategory(cat);
    else setLocalCategory(cat);
    setVisibleCount(15);
  };

  const setSearch = (q) => {
    if (onSearchChange) onSearchChange(q);
    else setLocalSearch(q);
  };

  const allCategories =
    Array.isArray(categoriesList) && categoriesList.length > 0
      ? categoriesList
      : defaultCategories;

  const filteredProducts = useMemo(() => {
    let list = [...localProducts];

    if (activeCategory && activeCategory !== "All Products") {
      list = list.filter(
        (p) => (p.category || "").toLowerCase() === activeCategory.toLowerCase()
      );
    }

    if (activeSearch && activeSearch.trim()) {
      const q = activeSearch.toLowerCase().trim();
      list = list.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.bengaliName || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q)
      );
    }

    if (priceRange === "under500") list = list.filter((p) => Number(p.price) <= 500);
    else if (priceRange === "500-1500")
      list = list.filter((p) => Number(p.price) > 500 && Number(p.price) <= 1500);
    else if (priceRange === "1500-3000")
      list = list.filter((p) => Number(p.price) > 1500 && Number(p.price) <= 3000);
    else if (priceRange === "above3000") list = list.filter((p) => Number(p.price) > 3000);

    if (sortBy === "price-low") list.sort((a, b) => Number(a.price) - Number(b.price));
    else if (sortBy === "price-high")
      list.sort((a, b) => Number(b.price) - Number(a.price));
    else if (sortBy === "rating")
      list.sort((a, b) => Number(b.rating || 5) - Number(a.rating || 5));
    else if (sortBy === "newest")
      list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

    return list;
  }, [localProducts, activeCategory, activeSearch, sortBy, priceRange]);

  const shownProducts = filteredProducts.slice(0, visibleCount);

  return (
    <section id="catalog-section" className="w-full bg-white py-12 sm:py-16 border-t border-[#e7e8eb]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 space-y-6 sm:space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#fb5300]">
            {lang === "bn" ? "সকল ক্যাটাগরি ক্যাটালগ" : "CURATED STOREFRONT"}
          </p>
          <h2 className="text-2xl sm:text-4xl font-bold text-black tracking-tight">
            {lang === "bn" ? "সেরা পণ্যের সম্পূর্ণ সংগ্রহ" : "Explore Our Collection"}
          </h2>
          <p className="text-xs sm:text-sm text-[#3f4045]">
            {lang === "bn"
              ? "অরিজিনাল কোয়ালিটি ও দ্রুত ক্যাশ অন ডেলিভারিতে বেছে নিন আপনার পছন্দের পণ্য"
              : "Minimal silhouettes, verified quality and fast cash-on-delivery across Bangladesh."}
          </p>
        </div>

        {/* Clean Category Tabs & Controls Bar (0px hairline borders) */}
        <div className="border-y border-[#e7e8eb] py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            {allCategories.map((cat) => {
              const active = activeCategory === cat;
              const meta = categoryMetaList?.find((m) => m.id === cat);
              const label =
                cat === "All Products"
                  ? lang === "bn"
                    ? "সব পণ্য"
                    : "All Products"
                  : lang === "bn"
                  ? meta?.nameBn || cat
                  : cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`pb-1.5 text-xs sm:text-[13px] font-semibold uppercase tracking-wider whitespace-nowrap border-b-2 transition-colors ${
                    active
                      ? "border-[#fb5300] text-black"
                      : "border-transparent text-[#6E6D68] hover:text-black"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <div className="relative flex-1 sm:flex-initial sm:w-56">
              <Search className="w-3.5 h-3.5 text-[#6E6D68] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={activeSearch}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={lang === "bn" ? "ক্যাটালগে খুঁজুন..." : "Filter by name..."}
                className="w-full bg-[#f7f7f7] border border-[#e7e8eb] focus:border-black pl-9 pr-7 py-2 text-xs text-[#222] rounded-none outline-none"
              />
              {activeSearch && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6E6D68] hover:text-black"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="bg-white border border-[#e7e8eb] focus:border-black px-3 py-2 text-xs font-medium text-[#222] rounded-none outline-none"
              aria-label="Filter by price"
            >
              <option value="all">{lang === "bn" ? "সব মূল্য" : "All Prices"}</option>
              <option value="under500">{lang === "bn" ? "৳৫০০ এর নিচে" : "Under ৳500"}</option>
              <option value="500-1500">৳500 - ৳1,500</option>
              <option value="1500-3000">৳1,500 - ৳3,000</option>
              <option value="above3000">{lang === "bn" ? "৳৩০০০+" : "Above ৳3,000"}</option>
            </select>

            <div className="flex items-center gap-1.5 bg-white border border-[#e7e8eb] px-2.5 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#3f4045]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#222] outline-none"
                aria-label="Sort products"
              >
                <option value="featured">{lang === "bn" ? "জনপ্রিয়" : "Featured"}</option>
                <option value="newest">{lang === "bn" ? "নতুন পণ্য" : "Newest"}</option>
                <option value="price-low">{lang === "bn" ? "কম থেকে বেশি দাম" : "Price: Low to High"}</option>
                <option value="price-high">{lang === "bn" ? "বেশি থেকে কম দাম" : "Price: High to Low"}</option>
                <option value="rating">{lang === "bn" ? "সেরা রেটিং" : "Top Rated"}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {shownProducts.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {shownProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center bg-[#f7f7f7] border border-[#e7e8eb] rounded-none space-y-3">
            <p className="text-base font-bold text-[#222222]">
              {lang === "bn" ? "এই ক্যাটাগরিতে কোনো পণ্য পাওয়া যায়নি" : "No products matched your filter"}
            </p>
            <button
              type="button"
              onClick={() => {
                setCategory("All Products");
                setSearch("");
                setPriceRange("all");
                setSortBy("featured");
              }}
              className="px-6 py-2.5 bg-black hover:bg-[#fb5300] text-white text-xs font-bold uppercase tracking-wider rounded-none transition-colors"
            >
              {lang === "bn" ? "ফিল্টার রিসেট করুন" : "Reset Filters"}
            </button>
          </div>
        )}

        {/* Load More / Full Catalog CTA */}
        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          {filteredProducts.length > shownProducts.length && (
            <button
              type="button"
              onClick={() => setVisibleCount((prev) => prev + 10)}
              className="px-8 py-3 bg-black hover:bg-[#fb5300] text-white text-xs font-bold uppercase tracking-[0.15em] rounded-none transition-colors"
            >
              {lang === "bn" ? "আরও পণ্য লোড করুন" : "Load More Products"}
            </button>
          )}
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3 border border-black text-black hover:bg-black hover:text-white text-xs font-bold uppercase tracking-[0.15em] rounded-none transition-colors"
          >
            <span>{lang === "bn" ? "সম্পূর্ণ ক্যাটালগ দেখুন" : "View Full Catalog"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
