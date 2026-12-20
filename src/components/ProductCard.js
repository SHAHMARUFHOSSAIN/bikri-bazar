"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Eye, ShoppingBag, Star, Play, Zap } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";

const SAFE_IMG_FALLBACK =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='750' viewBox='0 0 600 750'%3E%3Crect width='600' height='750' fill='%23f2f2f2'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' fill='%23888888' font-family='sans-serif' font-size='20' font-weight='bold'%3EBIKRI BAZAR%3C/text%3E%3C/svg%3E";

export default function ProductCard({ product, onAddToCart, onQuickView } = {}) {
  const router = useRouter();
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    setQuickViewProduct,
    formatMoney,
  } = useStore();
  const { lang } = useLanguage();

  const [hovered, setHovered] = useState(false);

  if (!product) return null;

  const images = [
    product.image,
    ...(Array.isArray(product.gallery) ? product.gallery : []),
  ].filter(Boolean);
  const uniqueImages = [...new Set(images)];
  const primaryImage = uniqueImages[0] || "";
  const secondaryImage = uniqueImages[1] || null;
  const hasVideo =
    Boolean(product.videoUrl) ||
    (Array.isArray(product.videos) && product.videos.length > 0);

  const wishlisted = isInWishlist ? isInWishlist(product.id) : false;
  const outOfStock = product.inStock === false || Number(product.stock) <= 0;

  const hasDiscount =
    Number(product.originalPrice) > Number(product.price) &&
    Number(product.originalPrice) > 0;
  const discountPct = hasDiscount
    ? Math.round(
        ((Number(product.originalPrice) - Number(product.price)) /
          Number(product.originalPrice)) *
          100
      )
    : 0;

  const displayTitle =
    lang === "bn" ? product.bengaliName || product.name : product.name;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      addToCart(product, 1);
    }
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(product, 1);
    router.push("/checkout");
  };

  const handleQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    } else if (setQuickViewProduct) {
      setQuickViewProduct(product);
    } else {
      router.push(`/products/${product.id}`);
    }
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist?.(product);
  };

  const variants = Array.isArray(product.variants) ? product.variants.slice(0, 4) : [];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group bg-white border border-transparent hover:border-[#eaeaea] rounded-none transition-all duration-300 flex flex-col justify-between min-w-0"
    >
      {/* Top Thumbnail Container (Miona / Coolmate 0px sharp portrait frame) */}
      <div className="relative aspect-[4/5] w-full bg-[#f5f5f5] overflow-hidden rounded-none">
        <Link href={`/products/${product.id}`} className="block w-full h-full">
          <img
            src={primaryImage || SAFE_IMG_FALLBACK}
            alt={displayTitle}
            onError={(e) => {
              if (e.currentTarget.src !== SAFE_IMG_FALLBACK) {
                e.currentTarget.src = SAFE_IMG_FALLBACK;
              }
            }}
            className={`w-full h-full object-cover transition-all duration-700 ${
              secondaryImage && hovered
                ? "opacity-0 scale-105"
                : "opacity-100 group-hover:scale-105"
            }`}
            loading="lazy"
          />
          {secondaryImage && (
            <img
              src={secondaryImage}
              alt={displayTitle}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                hovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
              }`}
              loading="lazy"
            />
          )}
        </Link>

        {/* Top-Left Minimal Badges */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1 pointer-events-none">
          {hasDiscount && (
            <span className="bg-[#fb5300] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">
              -{discountPct}%
            </span>
          )}
          {!hasDiscount && product.isNew && (
            <span className="bg-black text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">
              {lang === "bn" ? "নতুন" : "NEW"}
            </span>
          )}
          {outOfStock && (
            <span className="bg-[#222222] text-white text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-none">
              {lang === "bn" ? "স্টক আউট" : "SOLD OUT"}
            </span>
          )}
          {hasVideo && (
            <span className="bg-black/80 text-white text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-none inline-flex items-center gap-1">
              <Play className="w-2.5 h-2.5 fill-white" />
              <span>VIDEO</span>
            </span>
          )}
        </div>

        {/* Top-Right Quick Actions (Wishlist + Quick View) */}
        <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            aria-label="Add to wishlist"
            className={`w-8 h-8 flex items-center justify-center rounded-none border transition-all duration-200 ${
              wishlisted
                ? "bg-[#fb5300] border-[#fb5300] text-white"
                : "bg-white/95 border-[#eaeaea] text-[#222222] hover:bg-[#fb5300] hover:border-[#fb5300] hover:text-white"
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${wishlisted ? "fill-white" : ""}`} />
          </button>

          <button
            type="button"
            onClick={handleQuickView}
            aria-label="Quick view"
            className="hidden sm:flex w-8 h-8 items-center justify-center rounded-none bg-white/95 border border-[#eaeaea] text-[#222222] hover:bg-black hover:border-black hover:text-white opacity-0 group-hover:opacity-100 transition-all duration-200"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Bottom Hover Action Bar on Desktop (Quick Add + Buy Now) */}
        {!outOfStock && (
          <div className="hidden lg:grid grid-cols-2 gap-1.5 absolute inset-x-2.5 bottom-2.5 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="bg-white text-[#222222] hover:bg-black hover:text-white py-2.5 px-2 text-[11px] font-bold uppercase tracking-wider rounded-none shadow-sm transition-colors inline-flex items-center justify-center gap-1"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? "কার্ট" : "Quick Add"}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="bg-[#fb5300] text-white hover:bg-[#d64700] py-2.5 px-2 text-[11px] font-bold uppercase tracking-wider rounded-none shadow-sm transition-colors inline-flex items-center justify-center gap-1"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? "অর্ডার" : "Buy Now"}</span>
            </button>
          </div>
        )}
      </div>

      {/* Product Info Block (Clean Miona Typography & Spacing) */}
      <div className="pt-3 pb-2 px-1 sm:px-2 flex-1 flex flex-col justify-between space-y-1.5 min-w-0">
        <div className="space-y-1">
          <Link
            href={`/products/${product.id}`}
            className="block text-[13px] sm:text-[14px] font-medium text-black hover:text-[#fb5300] transition-colors line-clamp-1"
            title={displayTitle}
          >
            {displayTitle}
          </Link>

          {/* Rating Stars */}
          <div className="flex items-center gap-1 text-[11px] text-[#3f4045]">
            <div className="flex items-center gap-0.5 text-[#fb5300]">
              {[...Array(5)].map((_, idx) => (
                <Star
                  key={idx}
                  className={`w-3 h-3 ${
                    idx < Math.round(product.rating || 5)
                      ? "fill-[#fb5300] text-[#fb5300]"
                      : "text-[#d4d4d4]"
                  }`}
                />
              ))}
            </div>
            <span className="text-[11px] text-[#727272]">
              ({product.reviewsCount || 0})
            </span>
          </div>

          {/* Price Row */}
          <div className="flex items-baseline gap-2 pt-0.5">
            <span className="text-[14px] sm:text-[15px] font-bold text-[#232630]">
              {formatMoney ? formatMoney(product.price) : `৳${product.price}`}
            </span>
            {hasDiscount && (
              <span className="text-[12px] text-[#a3a3a3] line-through">
                {formatMoney
                  ? formatMoney(product.originalPrice)
                  : `৳${product.originalPrice}`}
              </span>
            )}
          </div>
        </div>

        {/* Optional Variant Swatches OR Mobile Fast-Order Buttons */}
        {variants.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            {variants.map((v, i) => (
              <span
                key={i}
                className="px-1.5 py-0.5 border border-[#e7e8eb] text-[10px] font-medium text-[#3f4045] rounded-none"
              >
                {typeof v === "string" ? v : v.name || v.label}
              </span>
            ))}
          </div>
        )}

        {/* Mobile/Tablet Always-Accessible Quick Actions */}
        {!outOfStock && (
          <div className="lg:hidden pt-2 grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="border border-[#222222] bg-white text-[#222222] hover:bg-black hover:text-white py-2 text-[10px] font-bold uppercase tracking-wider rounded-none transition-colors"
            >
              {lang === "bn" ? "+ কার্ট" : "+ Cart"}
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="bg-[#fb5300] hover:bg-[#d64700] text-white py-2 text-[10px] font-bold uppercase tracking-wider rounded-none transition-colors"
            >
              {lang === "bn" ? "অর্ডার করুন" : "Buy Now"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
