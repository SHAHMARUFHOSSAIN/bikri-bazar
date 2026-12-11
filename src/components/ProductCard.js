"use client";

import { motion } from "framer-motion";
import { Plus, Check, Star, Eye, Heart, BarChart2 } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { getSecondaryImage } from "../lib/utils";
import { LUXURY_EASE } from "./MotionPrimitives";

export default function ProductCard({ product, onAddToCart, onQuickView }) {
  const [isJustAdded, setIsJustAdded] = useState(false);
  const { lang, t } = useLanguage();
  const {
    toggleWishlist,
    isInWishlist,
    toggleCompare,
    isInCompare,
    formatMoney,
    addToCart: storeAddToCart,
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
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.4, ease: LUXURY_EASE }}
      className="group bg-white rounded-2xl overflow-hidden border border-[#E6E2D8] hover:border-[#0C0D10]/30 hover:shadow-luxury transition-all duration-300 flex flex-col justify-between relative min-w-0"
    >
      {/* Responsive Gallery Frame: 1:1 on mobile to prevent horizontal image crop, 4:5 editorial on sm+ */}
      <div className="relative aspect-square sm:aspect-[4/5] w-full overflow-hidden bg-[#F3F1EC]">
        <Link href={`/products/${product.id}`} className="block w-full h-full relative">
          {/* Primary Image */}
          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover object-center transition-all duration-700 ease-out ${
              hasDistinctSecondary
                ? "group-hover:opacity-0 group-hover:scale-105"
                : "group-hover:scale-105"
            }`}
            loading="lazy"
          />

          {/* Secondary Product Image Revealed on Hover */}
          {hasDistinctSecondary && (
            <img
              src={secondaryImage}
              alt={`${product.name} alternate view`}
              className="absolute inset-0 w-full h-full object-cover object-center opacity-0 scale-105 group-hover:opacity-100 group-hover:scale-100 transition-all duration-700 ease-out"
              loading="lazy"
            />
          )}
        </Link>

        {/* Minimalist Top-Left Editorial Badges */}
        <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex flex-col gap-1 items-start pointer-events-none z-10 max-w-[65%]">
          {product.badge && (
            <span className="px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.1em] sm:tracking-[0.14em] bg-white/90 backdrop-blur-md text-brand-primary border border-[#E6E2D8] truncate max-w-full">
              {product.badge}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="px-1.5 py-0.5 sm:px-2 rounded-full text-[8px] sm:text-[9px] font-bold uppercase tracking-wider bg-brand-primary text-white">
              -{discountPercent}%
            </span>
          )}
        </div>

        {/* Top-Right Micro-Interaction Icons: Wishlist & Compare */}
        <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex flex-col gap-1 sm:gap-1.5 z-10">
          <motion.button
            whileTap={{ scale: 0.8 }}
            onClick={handleWishlist}
            className={`p-1.5 sm:p-2 rounded-full backdrop-blur-md border transition-all shadow-xs ${
              isFavorited
                ? "bg-white border-rose-200 text-rose-600"
                : "bg-white/85 border-[#E6E2D8] text-[#0C0D10]/70 hover:text-rose-600 hover:bg-white"
            }`}
            title={isFavorited ? "Remove from Wishlist" : "Add to Wishlist"}
            aria-label={isFavorited ? "Remove from Wishlist" : "Add to Wishlist"}
          >
            <Heart className={`w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform ${isFavorited ? "fill-rose-600 scale-110" : ""}`} />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={handleCompare}
            className={`hidden sm:flex p-2 rounded-full backdrop-blur-md border transition-all shadow-xs ${
              isCompared
                ? "bg-brand-primary border-brand-primary text-white"
                : "bg-white/85 border-[#E6E2D8] text-[#0C0D10]/70 hover:text-brand-primary hover:bg-white opacity-0 group-hover:opacity-100"
            }`}
            title={isCompared ? "Remove from Compare" : "Compare Product"}
            aria-label="Compare Product"
          >
            <BarChart2 className="w-3.5 h-3.5" />
          </motion.button>
        </div>

        {/* Slide-Up Quick Actions Bar on Desktop Hover */}
        <div className="hidden sm:flex absolute inset-x-3 bottom-3 items-center gap-2 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
          <button
            onClick={handleOpenQuickView}
            className="flex-1 py-2.5 px-3 rounded-full bg-white/95 hover:bg-white text-brand-primary text-[11px] font-semibold shadow-md flex items-center justify-center gap-1.5 backdrop-blur-md border border-[#E6E2D8] transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{t("quickView")}</span>
          </button>

          <motion.button
            whileTap={isOutOfStock ? undefined : { scale: 0.94 }}
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`py-2.5 px-3.5 rounded-full text-[11px] font-semibold shadow-md flex items-center justify-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
              isOutOfStock
                ? "bg-stone-300 text-stone-600"
                : isJustAdded
                ? "bg-[#153E2F] text-white"
                : "bg-brand-primary hover:bg-brand-primary/90 text-white"
            }`}
            aria-label="Add to Cart"
          >
            {isOutOfStock ? (
              <span className="text-[10px]">0</span>
            ) : isJustAdded ? (
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            ) : (
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
            )}
          </motion.button>
        </div>
      </div>

      {/* Product Content Details */}
      <div className="p-2.5 sm:p-4 flex flex-col justify-between flex-1 gap-2 sm:gap-2.5 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center justify-between gap-1.5 text-[9px] sm:text-[10px] mb-1 min-w-0">
            <span className="uppercase tracking-[0.08em] sm:tracking-[0.14em] text-brand-accent font-bold truncate min-w-0">
              {product.category}
            </span>
            <div className="flex items-center gap-0.5 sm:gap-1 text-[#0C0D10] font-semibold shrink-0">
              <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 fill-brand-accent text-brand-accent" />
              <span>{product.rating}</span>
            </div>
          </div>

          <Link href={`/products/${product.id}`} className="block min-w-0">
            <h3 className="text-xs sm:text-sm font-semibold text-[#0C0D10] leading-snug line-clamp-2 group-hover:text-brand-primary transition-colors">
              {displayName}
            </h3>
          </Link>
        </div>

        {/* Pricing and Mobile Add to Cart */}
        <div className="pt-2 sm:pt-2.5 border-t border-[#E6E2D8]/80 flex items-center justify-between gap-1.5 sm:gap-2 mt-auto min-w-0">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
              <span className="text-xs sm:text-base font-bold text-[#0C0D10] whitespace-nowrap">
                {formatMoney(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-[10px] sm:text-[11px] text-[#6E6D68] line-through whitespace-nowrap">
                  {formatMoney(product.originalPrice)}
                </span>
              )}
            </div>
          </div>

          <motion.button
            whileTap={isOutOfStock ? undefined : { scale: 0.92 }}
            onClick={handleAdd}
            disabled={isOutOfStock}
            className={`px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-[11px] font-semibold flex items-center gap-1 transition-all shrink-0 disabled:opacity-60 disabled:cursor-not-allowed ${
              isOutOfStock
                ? "bg-stone-200 text-stone-500"
                : isJustAdded
                ? "bg-[#153E2F] text-white"
                : "bg-[#F3F1EC] hover:bg-brand-primary text-brand-primary hover:text-white"
            }`}
            aria-label="Add to Cart"
          >
            {isOutOfStock ? (
              <span className="text-[10px]">{lang === "bn" ? "স্টক শেষ" : "Sold Out"}</span>
            ) : isJustAdded ? (
              <>
                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">{t("added")}</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span className="hidden sm:inline">{t("addToCart")}</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
