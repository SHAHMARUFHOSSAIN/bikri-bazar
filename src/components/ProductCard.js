"use client";

import { motion } from "framer-motion";
import { Plus, Check, Star, Eye, Heart, BarChart2, Zap } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { getSecondaryImage } from "../lib/utils";
import { LUXURY_EASE } from "./MotionPrimitives";

export default function ProductCard({ product, onAddToCart, onQuickView }) {
  const [isJustAdded, setIsJustAdded] = useState(false);
  const router = useRouter();
  const { lang, t } = useLanguage();
  const {
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    formatMoney,
    addToCart: storeAddToCart,
    setIsCartOpen,
    setQuickViewProduct
  } = useStore();

  const secondaryImage = getSecondaryImage(product);
  const hasDistinctSecondary = secondaryImage && secondaryImage !== product.image;
  const isOutOfStock = product?.inStock === false || (typeof product?.stock === "number" && product.stock <= 0);

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    if (onAddToCart) {
      onAddToCart(product);
    } else {
      storeAddToCart(product, 1);
    }
    setIsJustAdded(true);
    setTimeout(() => setIsJustAdded(false), 1200);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    storeAddToCart(product, 1);
    setIsCartOpen(false);
    router.push("/checkout");
  };

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  const handleCompare = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleCompare(product);
  };

  const handleOpenQuickView = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    } else {
      setQuickViewProduct(product);
    }
  };

  const isFavorited = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const displayName = lang === "bn" ? (product.bengaliName || product.name) : product.name;

  return (
    <div className="group card-premium overflow-hidden flex flex-col justify-between relative min-w-0 w-full">
      {/* Responsive Gallery Frame: consistent crisp 1:1 square across all viewports */}
      <div className="relative aspect-square w-full overflow-hidden img-frame">
        <Link href={`/products/${product.id}`} className="block w-full h-full relative">
          {/* Primary Image */}
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover object-center transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              hasDistinctSecondary
                ? "group-hover:opacity-0 group-hover:scale-[1.08]"
                : "group-hover:scale-[1.08]"
            }`}
            loading="lazy"
          />

          {/* Secondary Product Image Revealed on Hover */}
          {hasDistinctSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-[1.08] group-hover:opacity-100 group-hover:scale-100 transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
              loading="lazy"
            />
          )}

          {/* Subtle vignette for depth */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        </Link>

        {/* Minimalist Top-Left Editorial Badges */}
        <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 flex flex-col gap-1.5 items-start pointer-events-none z-10 max-w-[66%]">
          {product.badge && (
            <span className="px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] bg-white/95 backdrop-blur-md text-brand-primary border border-white/60 shadow-xs truncate max-w-full">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-2 py-1 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.1em] bg-brand-primary text-white shadow-xs ring-1 ring-white/10">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Top-Right Micro-Interaction Icons: Wishlist & Compare */}
        <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 flex flex-col gap-1.5 z-10">
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleWishlist}
            className={`p-2 rounded-full backdrop-blur-md border transition-all shadow-xs ${
              isFavorited
                ? "bg-white border-rose-200 text-rose-600 shadow-sm"
                : "bg-white/90 border-white/60 text-[#0C0D10]/70 hover:text-rose-600 hover:bg-white hover:border-rose-200"
            }`}
            title={isFavorited ? "Remove from Wishlist" : "Add to Wishlist"}
            aria-label={isFavorited ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            <Heart className={`w-3.5 h-3.5 transition-transform ${isFavorited ? "fill-rose-600 scale-110" : ""}`} />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleCompare}
            className={`hidden sm:flex p-2 rounded-full backdrop-blur-md border transition-all shadow-xs ${
              isCompared
                ? "bg-brand-primary border-brand-primary text-white"
                : "bg-white/90 border-white/60 text-[#0C0D10]/70 hover:text-brand-primary hover:bg-white hover:border-brand-accent/40 opacity-0 group-hover:opacity-100"
            }`}
            title={isCompared ? "Remove from Compare" : "Compare Product"}
            aria-label="Compare Product"
          >
            <BarChart2 className="w-3.5 h-3.5" />
          </motion.button>
        </div>

        {/* Slide-Up Quick Actions Bar on Desktop Hover */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 items-center gap-2 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 z-10">
          <button
            onClick={handleOpenQuickView}
            className="flex-1 py-2.5 px-3 rounded-full bg-white/95 hover:bg-white text-brand-primary text-xs font-semibold shadow-md flex items-center justify-center gap-1.5 backdrop-blur-md border border-white/60 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t("quickView")}</span>
          </button>

          <motion.button
            whileTap={isOutOfStock ? undefined : { scale: 0.94 }}
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`py-2.5 px-3.5 rounded-full text-xs font-semibold shadow-md flex items-center justify-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isOutOfStock
                ? "bg-stone-300 text-stone-600"
                : isJustAdded
                ? "bg-[#153E2F] text-white"
                : "bg-brand-primary hover:bg-brand-primary/90 text-white"
            }`}
            aria-label="Add to Cart"
          >
            {isOutOfStock ? (
              <span className="text-[11px]">0</span>
            ) : isJustAdded ? (
              <Check className="w-4 h-4 stroke-[2.5]" />
            ) : (
              <Plus className="w-4 h-4 stroke-[2.5]" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-3.5 sm:p-4 flex flex-col justify-between flex-1 gap-2.5 min-w-0 bg-white">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1.5 mb-1.5 min-w-0">
            <span className="gold-underline uppercase tracking-[0.12em] text-[10px] sm:text-[11px] text-brand-accent font-bold truncate min-w-0">
              {product.category}
            </span>
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#F6F3EC] text-[#0C0D10] font-semibold text-[10px] shrink-0">
              <Star className="w-3 h-3 fill-brand-accent text-brand-accent" />
              <span>{product.rating}</span>
            </div>
          </div>

          <Link href={`/products/${product.id}`} className="block min-w-0">
            <h3 className="text-[13px] sm:text-[15px] font-semibold text-[#0C0D10] leading-snug line-clamp-2 group-hover:text-brand-primary transition-colors">
              {displayName}
            </h3>
          </Link>
        </div>

        {/* Pricing and Mobile Add to Cart */}
        <div className="pt-2.5 border-t border-[#EFEAE0] flex items-center justify-between gap-1.5 sm:gap-2 mt-auto min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
              <span className="text-[14px] sm:text-[17px] font-extrabold text-[#0C0D10] whitespace-nowrap tracking-tight">
                {formatMoney(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[11px] sm:text-xs text-[#9b988f] line-through whitespace-nowrap">
                  {formatMoney(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <motion.button
            whileTap={isOutOfStock ? undefined : { scale: 0.94 }}
            onClick={handleBuyNow}
            disabled={isOutOfStock}
            className={`btn-sheen px-3 sm:px-3.5 py-2 rounded-full text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0 disabled:opacity-60 disabled:cursor-not-allowed ${
              isOutOfStock
                ? "bg-stone-200 text-stone-500"
                : "bg-brand-primary hover:bg-[#1C1D22] text-white shadow-sm hover:shadow-premium"
            }`}
            aria-label="Buy Now"
          >
            {isOutOfStock ? (
              <span className="text-[11px]">{lang === "bn" ? "স্টক শেষ" : "Sold Out"}</span>
            ) : (
              <>
                <Zap className="w-3.5 h-3.5 fill-brand-accentBright text-brand-accentBright" />
                <span>Buy Now</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );
}
