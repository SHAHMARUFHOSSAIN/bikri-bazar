"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { LUXURY_EASE } from "./MotionPrimitives";

export default function CompareModal() {
  const { compareList, isCompareOpen, setIsCompareOpen, toggleCompare, clearCompare, addToCart, formatMoney } = useStore();
  const { lang } = useLanguage();

  return (
    <AnimatePresence>
      {isCompareOpen && compareList.length > 0 && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Compare Products"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCompareOpen(false)}
            className="fixed inset-0 bg-[#0C0D10]/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 16 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            className="relative bg-[#FAF9F6] rounded-3xl max-w-5xl w-full p-6 sm:p-8 shadow-luxury-lg border border-[#E6E2D8] max-h-[90vh] flex flex-col z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E2D8] shrink-0">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-accent block mb-0.5">
                  {lang === "bn" ? "স্পেসিফিকেশন তুলনা" : "SIDE-BY-SIDE COMPARISON"}
                </span>
                <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0C0D10]">
                  {lang === "bn" ? "পণ্য তুলনা করুন" : "Compare Pieces"}
                </h3>
                <p className="text-[13px] text-[#6E6D68]">
                  {lang === "bn"
                    ? `একসাথে ${compareList.length}টি পণ্যের মান ও মূল্য তুলনা করছেন`
                    : `Comparing ${compareList.length} curated items`}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={clearCompare}
                  className="text-[13px] font-semibold text-rose-600 hover:bg-rose-50 px-3.5 py-2 rounded-full border border-rose-200 transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "সব মুছুন" : "Clear All"}</span>
                </button>
                <motion.button
                  whileHover={{ rotate: 90 }}
                  onClick={() => setIsCompareOpen(false)}
                  className="p-2 rounded-full hover:bg-[#F3F1EC] text-[#0C0D10] transition-colors"
                  aria-label="Close comparison"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>
            </div>

            {/* Comparison Grid */}
            <div className="overflow-x-auto py-6 flex-1">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 min-w-[600px]">
                {compareList.map((product) => (
                  <div
                    key={product.id}
                    className="bg-white rounded-2xl p-4 border border-[#E6E2D8] flex flex-col justify-between relative group hover:border-brand-primary/40 transition-all"
                  >
                    <button
                      onClick={() => toggleCompare(product)}
                      className="absolute top-3 right-3 p-1.5 rounded-full bg-[#FAF9F6] text-[#6E6D68] hover:text-rose-600 border border-[#E6E2D8] z-10 transition-colors"
                      title="Remove from comparison"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div>
                      <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-[#F3F1EC] mb-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <span className="text-[11px] font-bold uppercase tracking-wider text-brand-accent">
                        {product.category}
                      </span>

                      <h4 className="font-semibold text-[13px] sm:text-sm text-[#0C0D10] mt-1 line-clamp-2 leading-snug">
                        {lang === "bn" ? (product.bengaliName || product.name) : product.name}
                      </h4>

                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-base font-bold text-brand-primary">
                          {formatMoney(product.price)}
                        </span>
                        {product.originalPrice && (
                          <span className="text-[13px] text-[#6E6D68] line-through">
                            {formatMoney(product.originalPrice)}
                          </span>
                        )}
                      </div>

                      <div className="mt-4 pt-4 border-t border-[#E6E2D8] space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[#6E6D68]">{lang === "bn" ? "রেটিং:" : "Rating:"}</span>
                          <span className="font-bold text-[#0C0D10]">★ {product.rating || 5.0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6E6D68]">{lang === "bn" ? "স্টক:" : "Stock:"}</span>
                          <span className="font-semibold text-[#153E2F]">
                            {product.stock > 0 ? (lang === "bn" ? "ইন-স্টক" : "In Stock") : (lang === "bn" ? "স্টক আউট" : "Out of Stock")}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#6E6D68]">{lang === "bn" ? "ওয়ারেন্টি:" : "Warranty:"}</span>
                          <span className="font-semibold text-[#0C0D10] text-right truncate max-w-[110px]">
                            {product.specifications?.warranty || (lang === "bn" ? "৭ দিনের রিপ্লেসমেন্ট" : "7-Day Replacement")}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[#E6E2D8] space-y-2">
                      <button
                        onClick={() => addToCart(product, 1)}
                        className="w-full py-2.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] flex items-center justify-center gap-1.5 transition-all"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{lang === "bn" ? "কার্টে যোগ করুন" : "Add to Bag"}</span>
                      </button>

                      <Link
                        href={`/products/${product.id}`}
                        onClick={() => setIsCompareOpen(false)}
                        className="w-full py-2 rounded-full bg-[#FAF9F6] hover:bg-[#F3F1EC] text-[#0C0D10] border border-[#E6E2D8] font-semibold text-xs flex items-center justify-center gap-1 transition-all"
                      >
                        <span>{lang === "bn" ? "বিস্তারিত দেখুন" : "View Details"}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
