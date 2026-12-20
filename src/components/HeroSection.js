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
      {/* 1. Full-Bleed Editorial Slideshow (Miona / Vinova Mate Style — 0px sharp edges) */}
      {activeSlide && (
        <div className="relative w-full overflow-hidden bg-[#18181b] rounded-none">
          <div className="relative w-full min-h-[360px] sm:min-h-[470px] lg:min-h-[580px] flex items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id || current}
                initial={{ opacity: 0.45, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.35 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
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
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-black/15" />
              </motion.div>
            </AnimatePresence>

            {/* Left Editorial Content Overlay */}
            <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-16 py-12 sm:py-16">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`text-${activeSlide.id || current}-${lang}`}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.45 }}
                  className="max-w-xl text-left text-white space-y-4 sm:space-y-5"
                >
                  <p className="text-[12px] sm:text-[15px] lg:text-[18px] font-extrabold uppercase tracking-[0.14em] text-[#fb5300]">
                    {lang === "bn" ? activeSlide.badgeBn : activeSlide.badgeEn}
                  </p>

                  <h1 className="text-[28px] sm:text-[46px] lg:text-[62px] font-extrabold uppercase leading-[1.1] tracking-tight text-white">
                    {lang === "bn" ? activeSlide.titleBn : activeSlide.titleEn}
                  </h1>

                  <p className="text-[13px] sm:text-[15px] text-white/85 max-w-md leading-relaxed line-clamp-2 sm:line-clamp-none">
                    {lang === "bn" ? activeSlide.subtitleBn : activeSlide.subtitleEn}
                  </p>

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCategoryPick(activeSlide.category || "All Products")}
                      className="bg-white text-[#222222] hover:bg-[#fb5300] hover:text-white px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.12em] rounded-none transition-colors duration-200 inline-flex items-center gap-2"
                    >
                      <span>{lang === "bn" ? activeSlide.ctaBn || "এখনই কিনুন" : activeSlide.ctaEn || "Shop Now"}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <Link
                      href="/products"
                      className="border border-white/60 text-white hover:border-white hover:bg-white/10 px-6 py-3.5 text-xs sm:text-sm font-semibold uppercase tracking-[0.12em] rounded-none transition-colors"
                    >
                      {lang === "bn" ? "সব পণ্য" : "Explore All"}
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
                  className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/85 hover:bg-[#fb5300] text-[#222] hover:text-white items-center justify-center rounded-none transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrent((prev) => (prev + 1) % slides.length)}
                  aria-label="Next slide"
                  className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-white/85 hover:bg-[#fb5300] text-[#222] hover:text-white items-center justify-center rounded-none transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Miona Style Bottom Dot Indicators */}
                <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2.5">
                  {slides.map((s, idx) => (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setCurrent(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`transition-all rounded-none ${
                        idx === current
                          ? "w-8 h-1.5 bg-[#fb5300]"
                          : "w-3 h-1.5 bg-white/50 hover:bg-white"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 2. 3-Column Editorial Policy Bar (section-policy Style) */}
      <div className="w-full bg-white border-b border-[#e7e8eb]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            <div className="flex items-start sm:items-center gap-3.5 text-[#222222]">
              <div className="w-10 h-10 bg-[#f2f2f2] flex items-center justify-center shrink-0 rounded-none">
                <Truck className="w-5 h-5 text-black" />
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

            <div className="flex items-start sm:items-center gap-3.5 text-[#222222]">
              <div className="w-10 h-10 bg-[#f2f2f2] flex items-center justify-center shrink-0 rounded-none">
                <CreditCard className="w-5 h-5 text-black" />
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

            <div className="flex items-start sm:items-center gap-3.5 text-[#222222]">
              <div className="w-10 h-10 bg-[#f2f2f2] flex items-center justify-center shrink-0 rounded-none">
                <RotateCcw className="w-5 h-5 text-black" />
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
            {featuredCollections.map((cat) => {
              const matchingProductImg = products?.find(
                (p) => (p.category || "").toLowerCase() === (cat.id || "").toLowerCase() && p.image
              )?.image;
              const fallbackImg = matchingProductImg || getCategoryImage(cat);
              const catImg = cat.image || fallbackImg;
              return (
              <div
                key={cat.id}
                onClick={() => handleCategoryPick(cat.id)}
                className="group cursor-pointer bg-[#f2f2f2] rounded-none pb-6 sm:pb-8 text-center flex flex-col justify-between transition-colors hover:bg-[#ebebeb]"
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
                  <span className="inline-flex items-center gap-1.5 text-[12px] sm:text-[13px] font-semibold text-black group-hover:text-[#fb5300] transition-colors">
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
