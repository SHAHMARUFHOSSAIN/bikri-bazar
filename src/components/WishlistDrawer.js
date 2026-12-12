"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Heart, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { LUXURY_EASE } from "./MotionPrimitives";

export default function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    formatMoney
  } = useStore();
  const { lang } = useLanguage();

  const handleMoveToBag = (product) => {
    toggleWishlist(product);
    setIsWishlistOpen(false);
    addToCart(product, 1);
  };

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Wishlist Drawer">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setIsWishlistOpen(false)}
            className="absolute inset-0 bg-[#0C0D10]/55 backdrop-blur-sm"
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="w-screen max-w-md bg-[#FAF9F6] shadow-luxury-lg flex flex-col justify-between border-l border-[#E6E2D8]"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#E6E2D8] flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-primary text-white flex items-center justify-center">
                    <Heart className="w-4 h-4 fill-brand-accentBright text-brand-accentBright" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
                      {lang === "bn" ? "পছন্দের তালিকা" : "Saved Wishlist"}
                    </h3>
                    <span className="text-xs font-medium text-[#6E6D68]">
                      {wishlist.length} {lang === "bn" ? "টি পণ্য সংরক্ষিত" : "curated items"}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.2 }}
                  onClick={() => setIsWishlistOpen(false)}
                  className="p-2 rounded-full hover:bg-[#F3F1EC] text-[#0C0D10] transition-colors"
                  aria-label="Close wishlist"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-3">
                {wishlist.length === 0 ? (
                  <div className="text-center py-20 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#F3F1EC] text-[#6E6D68] flex items-center justify-center mx-auto">
                      <Heart className="w-7 h-7 stroke-[1.5]" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#0C0D10]">
                        {lang === "bn" ? "আপনার উইশলিস্ট এখনো খালি" : "Your wishlist is empty"}
                      </p>
                      <p className="text-sm text-[#6E6D68] max-w-xs mx-auto">
                        {lang === "bn"
                          ? "পছন্দের পণ্যের হার্ট আইকনে ক্লিক করে পরবর্তীতে কেনার জন্য সেভ করে রাখুন।"
                          : "Save pieces you love by tapping the heart icon while browsing."}
                      </p>
                    </div>
                    <Link
                      href="/products"
                      onClick={() => setIsWishlistOpen(false)}
                      className="btn-sheen inline-flex items-center gap-2 px-6 py-3 rounded-full bg-brand-primary text-white text-sm font-semibold tracking-wide hover:bg-brand-primary/90 transition-all"
                    >
                      <span>{lang === "bn" ? "কালেকশন দেখুন" : "Explore Collection"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ) : (
                  <AnimatePresence initial={false}>
                    {wishlist.map((item) => {
                      const title = lang === "bn" ? (item.bengaliName || item.name) : item.name;
                      return (
                        <motion.div
                          layout
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          transition={{ duration: 0.3, ease: LUXURY_EASE }}
                          key={item.id}
                          className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white border border-[#E6E2D8] hover:border-brand-primary/35 transition-colors"
                        >
                          <Link
                            href={`/products/${item.id}`}
                            onClick={() => setIsWishlistOpen(false)}
                            className="w-16 h-20 rounded-xl overflow-hidden bg-[#F3F1EC] shrink-0"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover"
                            />
                          </Link>

                          <div className="flex-1 min-w-0 space-y-1">
                            <span className="text-[11px] uppercase tracking-wider font-semibold text-brand-accent block">
                              {item.category}
                            </span>
                            <Link
                              href={`/products/${item.id}`}
                              onClick={() => setIsWishlistOpen(false)}
                              className="text-[13px] font-semibold text-[#0C0D10] hover:underline line-clamp-1 block"
                            >
                              {title}
                            </Link>
                            <div className="flex items-baseline gap-2">
                              <span className="text-sm font-bold text-[#0C0D10]">
                                {formatMoney(item.price)}
                              </span>
                              {item.originalPrice && (
                                <span className="text-[11px] text-[#6E6D68] line-through">
                                  {formatMoney(item.originalPrice)}
                                </span>
                              )}
                            </div>

                            <div className="pt-1 flex items-center gap-2">
                              <motion.button
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleMoveToBag(item)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white text-xs font-semibold transition-colors"
                              >
                                <ShoppingBag className="w-3 h-3" />
                                <span>{lang === "bn" ? "ব্যাগে নিন" : "Move to Bag"}</span>
                              </motion.button>
                            </div>
                          </div>

                          <button
                            onClick={() => toggleWishlist(item)}
                            className="p-2 text-[#6E6D68] hover:text-rose-600 transition-colors shrink-0"
                            aria-label="Remove from wishlist"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>

              {/* Footer */}
              {wishlist.length > 0 && (
                <div className="p-6 border-t border-[#E6E2D8] bg-white space-y-2.5">
                  <Link
                    href="/account?tab=wishlist"
                    onClick={() => setIsWishlistOpen(false)}
                    className="btn-sheen w-full py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all"
                  >
                    <span>{lang === "bn" ? "সম্পূর্ণ উইশলিস্ট পেজ দেখুন" : "View Full Wishlist Page"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
