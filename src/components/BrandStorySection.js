"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, ShoppingBag, Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { initialProducts } from "../lib/data";

export default function BrandStorySection({ products: propProducts } = {}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { addToCart, formatMoney } = useStore();
  const [products, setProducts] = useState(
    Array.isArray(propProducts) && propProducts.length > 0
      ? propProducts
      : initialProducts
  );
  const [activeLook, setActiveLook] = useState(0);

  useEffect(() => {
    if (Array.isArray(propProducts) && propProducts.length > 0) {
      setProducts(propProducts);
    } else {
      fetch("/api/products")
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && Array.isArray(d.products) && d.products.length > 0) {
            setProducts(d.products);
          }
        })
        .catch(() => {});
    }
  }, [propProducts]);

  const lookItems = products.slice(0, 2);

  if (lookItems.length === 0) return null;

  return (
    <section className="w-full bg-white py-12 sm:py-16 border-t border-[#e7e8eb]">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8">
        {/* Miona "Shop The Look" Centered Header */}
        <div className="text-center max-w-xl mx-auto mb-8 sm:mb-12 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#fb5300]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "এডিটোরিয়াল লুকবুক" : "EDITORIAL SPOTLIGHT"}</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-bold text-[#222222] tracking-tight">
            {lang === "bn" ? "শপ দ্য লুক" : "Shop The Look"}
          </h2>
          <p className="text-xs sm:text-sm text-[#3f4045]">
            {lang === "bn"
              ? "আমাদের জনপ্রিয় ও সর্বাধিক বিক্রিত পণ্য সরাসরি লুকবুক থেকে বেছে নিন"
              : "Trending signature pieces curated for effortless everyday style & gifting."}
          </p>
        </div>

        {/* 2-Column Editorial Lookbook Grid (0px sharp corners matching Miona lookbook) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {lookItems.map((item, idx) => {
            const title =
              lang === "bn" ? item.bengaliName || item.name : item.name;
            const isSelected = activeLook === idx;

            return (
              <div
                key={item.id}
                onMouseEnter={() => setActiveLook(idx)}
                className="group relative bg-[#f2f2f2] rounded-none overflow-hidden border border-[#e7e8eb]"
              >
                <div className="relative aspect-[4/4.2] w-full overflow-hidden bg-[#eaeaea] rounded-none">
                  <img
                    src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80"}
                    alt={title}
                    onError={(e) => {
                      const fb = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
                      if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

                  {/* Interactive Hotspot Pin */}
                  <button
                    type="button"
                    onClick={() => setActiveLook(idx)}
                    aria-label="Highlight lookbook product"
                    className={`hidden sm:flex absolute ${
                      idx === 0 ? "top-[48%] left-[38%]" : "top-[44%] right-[35%]"
                    } w-9 h-9 rounded-full items-center justify-center transition-all shadow-lg ${
                      isSelected
                        ? "bg-[#fb5300] text-white scale-110"
                        : "bg-white text-black hover:bg-[#fb5300] hover:text-white"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>

                  {/* Overlaid Bottom Sharp Mini Product Card */}
                  <div className="absolute inset-x-3 sm:inset-x-5 bottom-3 sm:bottom-5 bg-white border border-[#e7e8eb] p-3 sm:p-4 flex items-center justify-between gap-3 rounded-none shadow-lg">
                    <div className="flex items-center gap-3 min-w-0">
                      <Link
                        href={`/products/${item.id}`}
                        className="w-14 h-16 sm:w-16 sm:h-20 bg-[#f5f5f5] shrink-0 overflow-hidden rounded-none"
                      >
                        <img
                          src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80"}
                          alt={title}
                          onError={(e) => {
                            const fb = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80";
                            if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
                          }}
                          className="w-full h-full object-cover"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#fb5300]">
                          {item.category}
                        </p>
                        <Link
                          href={`/products/${item.id}`}
                          className="block text-xs sm:text-sm font-bold text-black hover:text-[#fb5300] truncate mt-0.5"
                        >
                          {title}
                        </Link>
                        <p className="text-xs sm:text-sm font-bold text-[#232630] mt-1">
                          {formatMoney ? formatMoney(item.price) : `৳${item.price}`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(item, 1);
                          router.push("/checkout");
                        }}
                        className="px-3.5 py-2.5 bg-black hover:bg-[#fb5300] text-white text-[11px] font-bold uppercase tracking-wider rounded-none transition-colors inline-flex items-center justify-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{lang === "bn" ? "কিনুন" : "Shop"}</span>
                      </button>
                      <Link
                        href={`/products/${item.id}`}
                        className="p-2.5 border border-[#e7e8eb] hover:border-black text-black flex items-center justify-center rounded-none transition-colors"
                        aria-label="View product details"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
