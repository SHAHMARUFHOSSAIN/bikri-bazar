"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import ProductCard from "../../components/ProductCard";
import ProductQuickViewModal from "../../components/ProductQuickViewModal";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import CompareModal from "../../components/CompareModal";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { initialProducts, categories } from "../../lib/data";
import { useLanguage } from "../../context/LanguageContext";
import { useCMS } from "../../context/CMSContext";
import { useStore } from "../../context/StoreContext";
import { getSecondaryImage } from "../../lib/utils";
import { LUXURY_EASE, RevealSection } from "../../components/MotionPrimitives";
import {
  Search,
  LayoutGrid,
  List,
  ShoppingBag,
  X,
  Star,
  Check
} from "lucide-react";

function ProductsCatalogContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { categoriesList, categoryMetaList, brandsList } = useCMS();
  const {
    cart,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    isCartOpen,
    setIsCartOpen,
    quickViewProduct,
    setQuickViewProduct,
    formatMoney
  } = useStore();

  const [products, setProducts] = useState(initialProducts);
  const [activeCategory, setActiveCategory] = useState(() => searchParams.get("cat") || "All Products");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState("default");
  const [priceFilter, setPriceFilter] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [minRating, setMinRating] = useState(0);
  const [viewMode, setViewMode] = useState("grid"); // 'grid' | 'list'
  const [justAddedId, setJustAddedId] = useState(null);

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

  // Load initial products from localStorage + backend API
  useEffect(() => {
    try {
      const stored = localStorage.getItem("bikri_bazar_products");
      if (stored) setProducts(JSON.parse(stored));
    } catch (e) {
      console.error(e);
    }

    fetch("/api/products?limit=200", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.products)) {
          setProducts(data.products);
          try {
            localStorage.setItem("bikri_bazar_products", JSON.stringify(data.products));
          } catch {}
        }
      })
      .catch(() => {});
  }, []);

  // Always react to URL query changes (?cat=... / ?q=... / /products) on client-side navigation
  useEffect(() => {
    const cat = searchParams.get("cat");
    const q = searchParams.get("q");
    setActiveCategory(cat || "All Products");
    setSearchQuery(q || "");
  }, [searchParams]);

  let filtered = products.filter((p) => {
    const pName = (p.name || "").toLowerCase();
    const pCategory = p.category || "";
    const pBrand = (p.brandName || "").toLowerCase();
    const matchesCategory = activeCategory === "All Products" || pCategory === activeCategory;
    const qLower = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !qLower ||
      pName.includes(qLower) ||
      (p.bengaliName && p.bengaliName.toLowerCase().includes(qLower)) ||
      pCategory.toLowerCase().includes(qLower) ||
      pBrand.includes(qLower) ||
      (p.description && p.description.toLowerCase().includes(qLower));

    let matchesPrice = true;
    if (priceFilter === "under500") matchesPrice = p.price < 500;
    else if (priceFilter === "500-1500") matchesPrice = p.price >= 500 && p.price <= 1500;
    else if (priceFilter === "1500-3000") matchesPrice = p.price > 1500 && p.price <= 3000;
    else if (priceFilter === "above3000") matchesPrice = p.price > 3000;

    const matchesStock = !inStockOnly || p.stock > 0;
    const matchesRating = minRating === 0 || (p.rating || 5) >= minRating;
    const matchesBrand =
      selectedBrand === "all" ||
      pBrand === selectedBrand.toLowerCase() ||
      pName.includes(selectedBrand.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(selectedBrand.toLowerCase()));

    return matchesCategory && matchesSearch && matchesPrice && matchesStock && matchesRating && matchesBrand;
  });

  if (sortBy === "price-low") filtered = [...filtered].sort((a, b) => a.price - b.price);
  else if (sortBy === "price-high") filtered = [...filtered].sort((a, b) => b.price - a.price);
  else if (sortBy === "rating") filtered = [...filtered].sort((a, b) => b.rating - a.rating);
  else if (sortBy === "newest") filtered = [...filtered].sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

  const handleCategorySelect = (cat) => {
    setActiveCategory(cat);
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All Products") {
      params.delete("cat");
    } else {
      params.set("cat", cat);
    }
    const qs = params.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  };

  const handleResetFilters = () => {
    setActiveCategory("All Products");
    setSelectedBrand("all");
    setSearchQuery("");
    setPriceFilter("all");
    setSortBy("default");
    setInStockOnly(false);
    setMinRating(0);
    router.replace("/products", { scroll: false });
  };

  const breadcrumbItems = [
    { label: t("allProducts"), href: "/products" },
    ...(activeCategory !== "All Products"
      ? [{ label: categoryTranslationMap[activeCategory] || activeCategory }]
      : [])
  ];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-white text-[#222222] flex flex-col justify-between pb-20 sm:pb-0">
      <Navbar />

      <main className="max-w-[1440px] mx-auto px-3 sm:px-8 py-6 sm:py-10 flex-1 w-full min-w-0 space-y-6">
        {/* Breadcrumb & Header */}
        <RevealSection y={14} className="space-y-4">
          <LuxuryBreadcrumb items={breadcrumbItems} />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#e7e8eb] pb-5">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fb5300] block mb-1.5">
                {lang === "bn" ? "সম্পূর্ণ ক্যাটালগ" : "CURATED ARCHIVE"}
              </span>
              <h1 className="text-[2rem] sm:text-5xl font-bold text-black tracking-tight">
                {lang === "bn" ? "বিক্রি বাজার ক্যাটালগ ও ফিল্টার" : "The Collection"}
              </h1>
              <p className="text-sm text-[#3f4045] mt-1.5">
                {lang === "bn" ? `মোট ${filtered.length} টি পণ্য প্রদর্শিত হচ্ছে` : `Displaying ${filtered.length} curated pieces`}
              </p>
            </div>

            {/* Quick Search */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
              <input
                type="text"
                placeholder={lang === "bn" ? "ক্যাটালগে নাম দিয়ে খুঁজুন..." : "Search in collection..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="premium-input w-full pl-10 pr-9 py-2.5 rounded-none text-sm font-medium"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6D68] hover:text-black"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </RevealSection>

        {/* Filter Controls Card */}
        <div className="bg-[#f7f7f7] p-4 sm:p-5 rounded-none border border-[#e7e8eb] space-y-4">
          {/* Categories Horizontal Animated Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
            {(categoriesList || categories).map((cat) => {
              const isActive = activeCategory === cat;
              const meta = categoryMetaList?.find((m) => m.id === cat);
              const label = lang === "bn" ? (meta?.nameBn || categoryTranslationMap[cat] || cat) : (cat === "All Products" ? "All Pieces" : cat);
              return (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  className={`relative px-4 py-2 rounded-full text-[13px] font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-white"
                      : "bg-[#FAF9F6] text-[#6E6D68] hover:text-brand-primary border border-[#E6E2D8]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalogPageCatPill"
                      transition={{ duration: 0.3, ease: LUXURY_EASE }}
                      className="absolute inset-0 bg-brand-primary rounded-full z-0"
                    />
                  )}
                  <span className="relative z-10">{label}</span>
                </button>
              );
            })}
          </div>

          {/* Secondary Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E6E2D8] text-[13px]">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedBrand}
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="premium-input px-3.5 py-2 rounded-full bg-[#FAF9F6] font-semibold text-[#0C0D10] cursor-pointer"
              >
                <option value="all">{lang === "bn" ? "সব ব্র্যান্ডস" : "All Brands"}</option>
                {(brandsList || []).map((b, i) => (
                  <option key={b.id || b.name || i} value={b.name}>{b.name}</option>
                ))}
              </select>

              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                className="px-3.5 py-2 rounded-full border border-[#E6E2D8] bg-[#FAF9F6] font-semibold text-[#0C0D10] focus:outline-none focus:border-[#0C0D10]"
              >
                <option value="all">{t("filterAllPrices")}</option>
                <option value="under500">{t("filterUnder500")}</option>
                <option value="500-1500">{t("filter500to1500")}</option>
                <option value="1500-3000">{t("filter1500to3000")}</option>
                <option value="above3000">{t("filterAbove3000")}</option>
              </select>

              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="px-3.5 py-2 rounded-full border border-[#E6E2D8] bg-[#FAF9F6] font-semibold text-[#0C0D10] focus:outline-none focus:border-[#0C0D10]"
              >
                <option value={0}>{lang === "bn" ? "সব রেটিং" : "All Ratings"}</option>
                <option value={4.5}>4.5★ & Above</option>
                <option value={4.0}>4.0★ & Above</option>
              </select>

              <label className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#FAF9F6] border border-[#E6E2D8] font-semibold text-[#0C0D10] cursor-pointer hover:border-[#0C0D10]/40 transition-colors">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="accent-[#0C0D10]"
                />
                <span>{lang === "bn" ? "শুধু ইন-স্টক" : "In Stock Only"}</span>
              </label>

              {(activeCategory !== "All Products" || selectedBrand !== "all" || priceFilter !== "all" || inStockOnly || minRating > 0 || searchQuery) && (
                <button
                  onClick={handleResetFilters}
                  className="text-[13px] font-semibold text-rose-600 hover:underline px-2.5 py-1"
                >
                  {t("resetFilters")}
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3.5 py-2 rounded-full border border-[#E6E2D8] bg-[#FAF9F6] font-semibold text-[#0C0D10] focus:outline-none focus:border-[#0C0D10]"
              >
                <option value="default">{t("sortFeatured")}</option>
                <option value="price-low">{t("sortPriceLow")}</option>
                <option value="price-high">{t("sortPriceHigh")}</option>
                <option value="rating">{t("sortRating")}</option>
                <option value="newest">{lang === "bn" ? "নতুন পণ্য" : "Newest Arrivals"}</option>
              </select>

              <div className="flex items-center border border-[#E6E2D8] rounded-full bg-[#FAF9F6] p-0.5">
                <button
                  onClick={() => setViewMode("grid")}
                  className={`p-2 rounded-full transition-all ${
                    viewMode === "grid" ? "bg-brand-primary text-white" : "text-[#6E6D68] hover:text-brand-primary"
                  }`}
                  title="Grid View"
                  aria-label="Grid View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode("list")}
                  className={`p-2 rounded-full transition-all ${
                    viewMode === "list" ? "bg-brand-primary text-white" : "text-[#6E6D68] hover:text-brand-primary"
                  }`}
                  title="List View"
                  aria-label="List View"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid or List */}
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-none border border-[#E6E2D8] p-8 space-y-4">
            <ShoppingBag className="w-12 h-12 text-[#C4BFB4] mx-auto stroke-1" />
            <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
              {t("noProductsFound")}
            </h3>
            <p className="text-sm text-[#6E6D68] max-w-sm mx-auto">
              {t("noProductsSub")}
            </p>
            <button
              onClick={handleResetFilters}
              className="px-6 py-3 rounded-none bg-brand-primary text-white text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#0C0D10] transition-all"
            >
              {t("resetFilters")}
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-4 lg:gap-5">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(p) => addToCart(p, 1)}
                onQuickView={(p) => setQuickViewProduct(p)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((product) => {
              const secImg = getSecondaryImage(product);
              const isJustAdded = justAddedId === product.id;
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={product.id}
                  className="bg-white rounded-none p-4 sm:p-5 border border-[#E6E2D8] hover:border-[#0C0D10] hover:shadow-premium transition-all flex flex-col sm:flex-row items-center gap-5 group"
                >
                  <Link
                    href={`/products/${product.id}`}
                    className="w-32 h-36 rounded-none overflow-hidden bg-[#F2F2F2] border border-[#E7E8EB] shrink-0 relative"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='500' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23f2f2f2'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23999' font-family='sans-serif' font-size='14'%3EBikri Bazar%3C/text%3E%3C/svg%3E";
                      }}
                      className="w-full h-full object-cover group-hover:opacity-0 transition-opacity duration-500"
                    />
                    {secImg && (
                      <img
                        src={secImg}
                        alt=""
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      />
                    )}
                  </Link>

                  <div className="flex-1 space-y-1.5 text-center sm:text-left">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-brand-accent">
                      {product.category}
                    </span>
                    <Link href={`/products/${product.id}`}>
                      <h3 className="font-semibold text-sm sm:text-base text-[#0C0D10] hover:text-brand-primary transition-colors">
                        {lang === "bn" ? (product.bengaliName || product.name) : product.name}
                      </h3>
                    </Link>
                    <p className="text-sm text-[#6E6D68] line-clamp-2 max-w-xl">
                      {product.description}
                    </p>
                    <div className="flex items-center gap-1.5 justify-center sm:justify-start text-[13px]">
                      <Star className="w-3.5 h-3.5 fill-brand-accent text-brand-accent" />
                      <span className="font-bold text-[#0C0D10]">{product.rating}</span>
                      <span className="text-[#6E6D68]">({product.reviewsCount} reviews)</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center sm:items-end gap-3 shrink-0 sm:border-l sm:border-[#E6E2D8] sm:pl-6 w-full sm:w-auto">
                    <div className="text-center sm:text-right">
                      <span className="text-lg font-bold text-brand-primary block">
                        {formatMoney(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[13px] text-[#6E6D68] line-through">
                          {formatMoney(product.originalPrice)}
                        </span>
                      )}
                    </div>

                    {(() => {
                      const out = product?.inStock === false || (typeof product?.stock === "number" && product.stock <= 0);
                      return (
                        <button
                          onClick={() => {
                            if (out) return;
                            addToCart(product, 1);
                            setJustAddedId(product.id);
                            setTimeout(() => setJustAddedId(null), 1000);
                          }}
                          disabled={out}
                          className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-semibold text-sm flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                            out
                              ? "bg-stone-300 text-stone-600"
                              : isJustAdded
                              ? "bg-[#153E2F] text-white"
                              : "bg-brand-primary hover:bg-brand-primary/90 text-white"
                          }`}
                        >
                          {!out && (isJustAdded ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-3.5 h-3.5" />)}
                          <span>
                            {out
                              ? (lang === "bn" ? "স্টক শেষ" : "Sold Out")
                              : isJustAdded
                              ? t("added")
                              : t("addToCart")}
                          </span>
                        </button>
                      );
                    })()}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={updateCartQty}
        onRemove={removeFromCart}
        onClearCart={clearCart}
      />

      <WishlistDrawer />

      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p) => addToCart(p, p.quantity || 1)}
      />

      <CompareModal />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <ProductsCatalogContent />
    </Suspense>
  );
}
