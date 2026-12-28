"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronLeft, ChevronRight, Truck, CreditCard, RotateCcw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { getCategoryImage } from "../lib/utils";

export default function HeroSection({ onSelectCategory, products = [] } = {}) {
  const router = useRouter();
  const { lang } = useLanguage();
  const { heroBanners, categoryMetaList, siteSettings } = useCMS();

  const activeBanners = (heroBanners || []).filter((b) => b.isActive !== false);
  const slides = activeBanners.length > 0 ? activeBanners : [];
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const activeSlide = slides[current] || slides[0];
  const threshold = Number(siteSettings?.freeDeliveryThreshold ?? 1500);

  const handleCategoryPick = (catName) => {
    if (onSelectCategory) {
      onSelectCategory(catName);
      const el = document.getElementById("catalog-section");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.push(`/products?cat=${encodeURIComponent(catName)}`);
  };

  const featuredCollections = (categoryMetaList || []).slice(0, 4);

  return (
    <section className="w-full bg-white">
      {/* 1. Full-Bleed Editorial Slideshow (Flagship Luxury Miona Look) */}
      {activeSlide && (
        <div className="relative w-full overflow-hidden bg-[#121316] rounded-none">
          <div className="relative w-full min-h-[410px] sm:min-h-[520px] lg:min-h-[630px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id || current}
                initial={{ opacity: 0.45, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 w-full h-full"
              >
                <img
                  src={activeSlide.image}
                  alt={lang === "bn" ? activeSlide.titleBn : activeSlide.titleEn}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&q=85&auto=format&fit=crop";
                  }}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-black/15" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
              </motion.div>
            </AnimatePresence>

            {/* Top-Right Editorial Index & Authenticity Badge (Desktop) */}
            <div className="hidden md:flex absolute top-6 right-8 lg:right-14 z-10 items-center gap-4 text-white/90 text-[11px] font-bold uppercase tracking-[0.22em]">
              <span className="px-3 py-1.5 bg-black/45 backdrop-blur-md border border-white/20">
                {lang === "bn" ? "১০০% অরিজিনাল কালেকশন" : "FLAGSHIP CURATION • 2026"}
              </span>
              {slides.length > 1 && (
                <span className="px-3 py-1.5 bg-black/45 backdrop-blur-md border border-white/20 tabular-nums">
                  <span className="text-[#fb5300]">{String(current + 1).padStart(2, "0")}</span>
                  <span className="mx-1 text-white/40">/</span>
                  <span>{String(slides.length).padStart(2, "0")}</span>
                </span>
              )}
            </div>

            {/* Left Editorial Content Overlay */}
            <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 py-12 sm:py-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`text-${activeSlide.id || current}-${lang}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.45 }}
                  className="max-w-2xl text-left text-white space-y-4 sm:space-y-6"
                >
                  <div className="inline-flex items-center gap-2.5 border-l-2 border-[#fb5300] pl-3">
                    <span className="text-[11px] sm:text-[13px] font-extrabold uppercase tracking-[0.22em] text-[#fb5300]">
                      {lang === "bn" ? activeSlide.badgeBn : activeSlide.badgeEn}
                    </span>
                    {activeSlide.tagEn && (
                      <span className="hidden sm:inline-block px-2 py-0.5 bg-white/15 backdrop-blur-sm text-white text-[10px] font-bold uppercase tracking-wider">
                        {lang === "bn" ? activeSlide.tagBn : activeSlide.tagEn}
                      </span>
                    )}
                  </div>

                  <h1 className="text-[28px] sm:text-[46px] lg:text-[60px] font-extrabold uppercase leading-[1.08] tracking-tight text-white drop-shadow-sm">
                    {lang === "bn" ? activeSlide.titleBn : activeSlide.titleEn}
                  </h1>

                  <p className="text-[13px] sm:text-[15px] text-white/85 max-w-lg leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {lang === "bn" ? activeSlide.subtitleBn : activeSlide.subtitleEn}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCategoryPick(activeSlide.category || "All Products")}
                      style={{ background: "linear-gradient(90deg, #FB5300 0%, #FF6B1A 55%, #D64700 100%)" }}
                      className="btn-sheen text-white hover:brightness-110 px-7 sm:px-9 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] rounded-none transition-all duration-200 inline-flex items-center gap-2.5 shadow-[0_12px_30px_-8px_rgba(251,83,0,0.65)] group"
                    >
                      <span>{lang === "bn" ? activeSlide.ctaBn || "এখনই কিনুন" : activeSlide.ctaEn || "Shop Collection"}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>

                    <Link
                      href="/products"
                      className="bg-black/35 backdrop-blur-md border border-white/60 text-white hover:bg-white hover:text-black hover:border-white px-6 py-3.5 sm:py-4 text-xs sm:text-sm font-bold uppercase tracking-[0.14em] rounded-none transition-all"
                    >
                      {lang === "bn" ? "সব পণ্য দেখুন" : "Explore All"}
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Subtle Prev/Next Controls on Desktop */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrent((prev) => (prev - 1 + slides.length) % slides.length)}
                  aria-label="Previous slide"
                  className="hidden md:flex absolute left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-black/40 backdrop-blur-md border border-white/25 hover:bg-[#fb5300] hover:border-[#fb5300] text-white items-center justify-center rounded-none transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
                  aria-label="Next slide"
                  className="hidden md:flex absolute right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 bg-black/40 backdrop-blur-md border border-white/25 hover:bg-[#fb5300] hover:border-[#fb5300] text-white items-center justify-center rounded-none transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Animated Miona Progress Dot Bar */}
                <div className="absolute bottom-5 sm:bottom-7 left-5 sm:left-10 lg:left-16 z-10 flex items-center gap-2.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setCurrent(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 transition-all rounded-none overflow-hidden ${
                        idx === current
                          ? "w-10 bg-white/30"
                          : "w-4 bg-white/40 hover:bg-white/80"
                      }`}
                    >
                      {idx === current && (
                        <motion.span
                          key={`bar-${current}`}
                          initial={{ width: "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 6, ease: "linear" }}
                          className="block h-full bg-[#fb5300]"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. 3-Column Editorial Policy Bar (section-policy Style) */}
      <div className="w-full bg-[#fafafa] border-b border-[#e7e8eb]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 sm:py-7">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8">
            <div className="flex items-start sm:items-center gap-3.5 text-[#222222] group">
              <div className="w-11 h-11 bg-white border border-[#e7e8eb] group-hover:border-[#fb5300] flex items-center justify-center shrink-0 rounded-none transition-colors">
                <Truck className="w-5 h-5 text-black group-hover:text-[#fb5300] transition-colors" />
              </div>
              <p className="text-[13px] leading-snug text-[#3f4045]">
                <strong className="text-[#222222] font-bold uppercase tracking-wide">
                  {lang === "bn" ? "ফ্রি ডেলিভারি :" : "FREE SHIPPING :"}
                </strong>{" "}
                {lang === "bn"
                  ? `৳${threshold} বা তার বেশি অর্ডারে সারাদেশে ফ্রি হোম ডেলিভারি।`
                  : `All orders of ৳${threshold} or more qualify for fast nationwide delivery.`}
              </p>
            </div>

            <div className="flex items-start sm:items-center gap-3.5 text-[#222222] group">
              <div className="w-11 h-11 bg-white border border-[#e7e8eb] group-hover:border-[#fb5300] flex items-center justify-center shrink-0 rounded-none transition-colors">
                <CreditCard className="w-5 h-5 text-black group-hover:text-[#fb5300] transition-colors" />
              </div>
              <p className="text-[13px] leading-snug text-[#3f4045]">
                <strong className="text-[#222222] font-bold uppercase tracking-wide">
                  {lang === "bn" ? "নিরাপদ পেমেন্ট :" : "FLEXIBLE PAYMENT :"}
                </strong>{" "}
                {lang === "bn"
                  ? "পণ্য হাতে পেয়ে ক্যাশ অন ডেলিভারি, বিকাশ, নগদ ও কার্ড পেমেন্ট।"
                  : "Cash on Delivery, bKash, Nagad, Rocket & Visa/Mastercard accepted."}
              </p>
            </div>

            <div className="flex items-start sm:items-center gap-3.5 text-[#222222] group">
              <div className="w-11 h-11 bg-white border border-[#e7e8eb] group-hover:border-[#fb5300] flex items-center justify-center shrink-0 rounded-none transition-colors">
                <RotateCcw className="w-5 h-5 text-black group-hover:text-[#fb5300] transition-colors" />
              </div>
              <p className="text-[13px] leading-snug text-[#3f4045]">
                <strong className="text-[#222222] font-bold uppercase tracking-wide">
                  {lang === "bn" ? "সহজ রিটার্ন পলিসি :" : "RETURN POLICY :"}
                </strong>{" "}
                {lang === "bn"
                  ? "যেকোনো সমস্যায় ৭ দিনের মধ্যে সহজ এক্সচেঞ্জ বা রিটার্ন গ্যারান্টি।"
                  : "Easy 7-day exchange and return support on verified online orders."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. 4-Column Collection Summary Showcase (section-collection-summary Style — 0px corners) */}
      {featuredCollections.length > 0 && (
        <div className="max-w-[1440px] mx-auto px-3 sm:px-8 pt-8 sm:pt-12 pb-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredCollections.map((cat, idx) => {
              const matchingProductImg = products?.find(
                (p) => (p.category || "").toLowerCase() === (cat.id || "").toLowerCase() && p.image
              )?.image;
              const fallbackImg = matchingProductImg || getCategoryImage(cat);
              const catImg = cat.image || fallbackImg;
              return (
              <div
                key={cat.id}
                onClick={() => handleCategoryPick(cat.id)}
                className="group cursor-pointer bg-[#f5f5f5] border border-[#e7e8eb] hover:border-black rounded-none pb-6 sm:pb-8 text-center flex flex-col justify-between transition-all hover:bg-white card-lift"
              >
                <div>
                  <div className="relative aspect-[4/4.3] w-full overflow-hidden bg-[#e7e8eb] rounded-none">
                    <img
                      src={catImg}
                      alt={lang === "bn" ? cat.nameBn || cat.id : cat.id}
                      onError={(e) => {
                        if (e.currentTarget.src !== fallbackImg) {
                          e.currentTarget.src = fallbackImg;
                        }
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="absolute top-3 left-3 bg-white/95 text-black px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em]">
                      0{idx + 1}
                    </span>
                  </div>

                  <h3 className="mt-5 mb-1.5 px-3 text-[13px] sm:text-[15px] font-extrabold uppercase tracking-wide text-[#222222] group-hover:text-[#fb5300] transition-colors">
                    {lang === "bn" ? cat.nameBn || cat.id : cat.id}
                  </h3>

                  <p className="hidden sm:block px-5 text-[13px] text-[#3f4045] leading-relaxed line-clamp-2">
                    {lang === "bn"
                      ? `${cat.nameBn || cat.id} — সেরা মানের কালেকশন এখন স্টকে।`
                      : `Curated ${cat.id} essentials crafted for quality & everyday style.`}
                  </p>
                </div>

                <div className="mt-3 sm:mt-4">
                  <span className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] font-bold uppercase tracking-wider text-black group-hover:text-[#fb5300] transition-colors">
                    <span>{lang === "bn" ? "শপ নাউ" : "Shop now"}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
