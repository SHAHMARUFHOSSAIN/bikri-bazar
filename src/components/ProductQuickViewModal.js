"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Star, Truck, RotateCcw, Check, ShoppingBag, CheckCircle2, ArrowRight, Heart, Zap } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { getProductGallery } from "../lib/utils";
import { LUXURY_EASE } from "./MotionPrimitives";

export default function ProductQuickViewModal({ product, isOpen, onClose, onAddToCart }) {
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [selectedQty, setSelectedQty] = useState(1);
  const [activeImage, setActiveImage] = useState("");
  const { lang, t } = useLanguage();
  const { formatMoney, toggleWishlist, isInWishlist, setIsCartOpen } = useStore();

  useEffect(() => {
    if (product) {
      setActiveImage(product.image);
      setSelectedQty(1);
      setAdded(false);
    }
  }, [product]);

  const gallery = product ? getProductGallery(product) : [];
  const isFavorited = product ? isInWishlist(product.id) : false;
  const stockCount = typeof product?.stock === "number" ? product.stock : 99;
  const isOutOfStock = product?.inStock === false || stockCount <= 0;

  const handleAdd = () => {
    if (!product || isOutOfStock) return;
    onAddToCart({ ...product, quantity: selectedQty });
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 850);
  };

  const handleBuyNow = () => {
    if (!product || isOutOfStock) return;
    onAddToCart({ ...product, quantity: selectedQty });
    setIsCartOpen?.(false);
    onClose?.();
    router.push("/checkout");
  };

  const discountPercent = product?.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const title = product ? (lang === "bn" ? (product.bengaliName || product.name) : product.name) : "";
  const subTitle = product ? (lang === "bn" ? product.name : (product.bengaliName || "")) : "";

  return (
    <AnimatePresence>
      {isOpen && product && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6 md:p-10"
          role="dialog"
          aria-modal="true"
          aria-label="Product Quick View"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0C0D10]/65 backdrop-blur-sm"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="relative bg-[#FAF9F6] border border-[#E6E2D8] rounded-none shadow-luxury-lg max-w-4xl w-full overflow-hidden z-10 flex flex-col md:flex-row max-h-[90vh]"
          >
            {/* Close Button */}
            <motion.button
              whileHover={{ rotate: 90 }}
              whileTap={{ scale: 0.92 }}
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-none bg-white/95 hover:bg-[#0C0D10] hover:text-white text-[#0C0D10] flex items-center justify-center shadow-sm transition-colors border border-[#E6E2D8]"
              aria-label="Close modal"
            >
              <X className="w-4 h-4" />
            </motion.button>

            {/* Left Media Area */}
            <div className="md:w-1/2 relative min-h-[280px] bg-[#F3F1EC] overflow-hidden flex flex-col justify-between p-4">
              <div className="relative flex-1 rounded-none overflow-hidden bg-white border border-[#E6E2D8]">
                <img
                  src={activeImage || product.image}
                  alt={product.name}
                  className="w-full h-full object-cover aspect-square"
                />
                {discountPercent > 0 && (
                  <span className="absolute top-3 left-3 bg-brand-primary text-white font-bold text-[11px] tracking-wider uppercase px-2.5 py-1 rounded-none">
                    -{discountPercent}% {t("off")}
                  </span>
                )}
              </div>

              {gallery.length > 1 && (
                <div className="flex items-center gap-2 pt-3 justify-center">
                  {gallery.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(img)}
                      className={`w-12 h-12 rounded-none overflow-hidden border-2 transition-all ${
                        (activeImage || product.image) === img
                          ? "border-brand-primary scale-105"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Product Details Area */}
            <div className="md:w-1/2 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto bg-white">
              <div className="space-y-4">
                {/* Category & Rating */}
                <div className="flex items-center justify-between pr-8">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-accent">
                    {product.category}
                  </span>
                  <div className="flex items-center text-[13px] font-semibold text-[#0C0D10]">
                    <Star className="w-3.5 h-3.5 fill-brand-accent text-brand-accent mr-1" />
                    <span>{product.rating}</span>
                    <span className="text-[#6E6D68] font-normal ml-1">({product.reviewsCount})</span>
                  </div>
                </div>

                {/* Title */}
                <div>
                  <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0C0D10] leading-snug">
                    {title}
                  </h3>
                  {subTitle && (
                    <p className="text-[13px] text-[#6E6D68] mt-1">{subTitle}</p>
                  )}
                </div>

                {/* Pricing */}
                <div className="flex items-baseline gap-3 py-3 border-y border-[#E6E2D8]">
                  <span className="text-2xl font-bold text-brand-primary">
                    {formatMoney(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-[#6E6D68] line-through">
                      {formatMoney(product.originalPrice)}
                    </span>
                  )}
                  {product.unit && (
                    <span className="text-xs text-[#6E6D68] font-medium ml-auto">
                      {product.unit}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-[13px] text-[#6E6D68] leading-relaxed">
                  {product.description}
                </p>

                {/* Specifications List */}
                {product.specifications && (
                  <div className="space-y-2 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0C0D10]">
                      {t("specificationsTitle")}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {Object.entries(product.specifications).map(([key, val]) => (
                        <div key={key} className="flex items-center gap-1.5 text-[#0C0D10] bg-[#FAF9F6] border border-[#E6E2D8] p-2 rounded-xl">
                          <CheckCircle2 className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                          <span className="font-medium line-clamp-1">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Guarantees */}
                <div className="flex items-center justify-between pt-2 text-xs">
                  <div className="flex items-center gap-4 text-[#0C0D10] font-medium">
                    <span className="flex items-center gap-1">
                      <Truck className="w-3.5 h-3.5 text-brand-accent" />
                      {t("codTitle")}
                    </span>
                    <span className="flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5 text-brand-primary" />
                      {t("returnTitle")}
                    </span>
                  </div>

                  <Link
                    href={`/products/${product.id}`}
                    onClick={onClose}
                    className="text-[13px] font-bold text-brand-primary hover:text-brand-accent inline-flex items-center gap-1 transition-colors"
                  >
                    <span>{lang === "bn" ? "সম্পূর্ণ পেজ" : "Full Details"}</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>

              <div className="pt-5 border-t border-[#E7E8EB] flex flex-wrap items-center gap-2.5 mt-5">
                <div className="flex items-center border border-[#E7E8EB] rounded-none bg-[#F7F7F7] px-1.5 py-1">
                  <button
                    onClick={() => setSelectedQty((prev) => Math.max(1, prev - 1))}
                    disabled={isOutOfStock}
                    className="w-7 h-7 rounded-none text-[#222222] hover:bg-white font-bold text-sm transition-colors disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="px-2.5 text-[13px] font-bold text-[#222222] min-w-[24px] text-center">
                    {selectedQty}
                  </span>
                  <button
                    onClick={() => setSelectedQty((prev) => Math.min(Math.max(1, stockCount), prev + 1))}
                    disabled={isOutOfStock || selectedQty >= stockCount}
                    className="w-7 h-7 rounded-none text-[#222222] hover:bg-white font-bold text-sm transition-colors disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-none border transition-colors ${
                    isFavorited
                      ? "border-[#fb5300] bg-[#fb5300]/10 text-[#fb5300]"
                      : "border-[#E7E8EB] bg-[#F7F7F7] text-[#222222] hover:border-black"
                  }`}
                  aria-label="Toggle wishlist"
                >
                  <Heart className={`w-4 h-4 ${isFavorited ? "fill-[#fb5300]" : ""}`} />
                </motion.button>

                <motion.button
                  whileTap={isOutOfStock ? undefined : { scale: 0.97 }}
                  onClick={handleAdd}
                  disabled={isOutOfStock}
                  className={`flex-1 min-w-[120px] py-3 px-4 rounded-none text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 border transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                    isOutOfStock
                      ? "bg-stone-300 border-stone-300 text-stone-600"
                      : added
                      ? "bg-black border-black text-white"
                      : "bg-white border-black text-black hover:bg-black hover:text-white"
                  }`}
                >
                  {isOutOfStock ? (
                    <span>{lang === "bn" ? "স্টক শেষ" : "Sold Out"}</span>
                  ) : added ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{t("addedToBag")}</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{lang === "bn" ? "কার্ট" : "Add to Cart"}</span>
                    </>
                  )}
                </motion.button>

                {!isOutOfStock && (
                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    onClick={handleBuyNow}
                    className="flex-1 min-w-[140px] py-3 px-4 rounded-none bg-[#fb5300] hover:bg-[#d64700] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>{lang === "bn" ? "এখনই অর্ডার" : "Buy Now"} • {formatMoney(product.price * selectedQty)}</span>
                  </motion.button>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
