"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  RotateCcw,
  ShieldCheck,
  Headphones,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { useStore } from "../context/StoreContext";
import { initialProducts } from "../lib/data";
import { getCategoryImage } from "../lib/utils";
import { LUXURY_EASE, RevealSection } from "./MotionPrimitives";

export default function HeroSection({ products = initialProducts }) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const { lang, t } = useLanguage();
  const { heroBanners, categoryMetaList, siteSettings } = useCMS();
  const { formatMoney } = useStore();

  const activeBanners = heroBanners.filter((b) => b.isActive !== false);
  const slides = activeBanners.length > 0 ? activeBanners : heroBanners;

  useEffect(() => {
    slides.forEach((s) => {
      if (s?.image && typeof window !== "undefined") {
        const img = new window.Image();
        img.src = s.image;
      }
    });
  }, [slides]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const slide = slides[currentSlide] || slides[0] || {};
  const catalog = products && products.length > 0 ? products : initialProducts;

  // Match spotlight product dynamically to the active hero slide's category
  const spotlightProduct =
    catalog.find((p) => p.category === slide.category && p.isBestSeller) ||
    catalog.find((p) => p.category === slide.category) ||
    catalog[0];

  const badgeText =
    lang === "bn"
      ? slide.badgeBn || slide.badgeEn || "মেগা অফার"
      : slide.badgeEn || slide.badgeBn || "New Season";
  const titleText =
    lang === "bn" ? slide.titleBn || slide.titleEn : slide.titleEn || slide.titleBn;
  const subText =
    lang === "bn"
      ? slide.subtitleBn || slide.subtitleEn
      : slide.subtitleEn || slide.subtitleBn;
  const tagText =
    lang === "bn" ? slide.tagBn || slide.tagEn : slide.tagEn || slide.tagBn;
  const ctaText =
    lang === "bn"
      ? slide.ctaBn || slide.ctaEn || "শপিং করুন"
      : slide.ctaEn || slide.ctaBn || "Explore Collection";

  const spotlightDiscount =
    spotlightProduct?.originalPrice && spotlightProduct.originalPrice > spotlightProduct.price
      ? Math.round(
          ((spotlightProduct.originalPrice - spotlightProduct.price) /
            spotlightProduct.originalPrice) *
            100
        )
      : 0;

  return (
    <section className="w-full relative overflow-x-clip bg-[#FAF9F6] pt-3 sm:pt-6 pb-8 sm:pb-12">
      {/* Ambient premium gold bloom */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[380px] bg-premium-radial" />
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 space-y-6 sm:space-y-9 min-w-0 relative">
        {/* ====================================================== */}
        {/* FLAGSHIP 12-COL ASYMMETRIC LUXURY HERO STAGE           */}
        {/* ====================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:gap-5 items-stretch">
          {/* LEFT 8 COLS: WIDE CINEMATIC EDITORIAL STAGE */}
          <div className="lg:col-span-9 relative rounded-2xl overflow-hidden shadow-premium-lg ring-1 ring-black/5 min-h-[240px] sm:min-h-[330px] lg:min-h-[400px] flex flex-col justify-between bg-[#1C1D22]">
            {/* Overlapping Crossfade (outgoing stays opaque underneath incoming, zero dark flash) */}
            <div className="absolute inset-0 z-0 pointer-events-none">
              <AnimatePresence initial={false}>
                <motion.div
                  key={slide.id || currentSlide}
                  initial={{ opacity: 0, scale: 1.03, zIndex: 1 }}
                  animate={{ opacity: 1, scale: 1, zIndex: 1 }}
                  exit={{
                    opacity: 0.99,
                    zIndex: 0,
                    transition: { duration: 0.65, ease: LUXURY_EASE },
                  }}
                  transition={{
                    opacity: { duration: 0.65, ease: LUXURY_EASE },
                    scale: { duration: 1.15, ease: LUXURY_EASE },
                  }}
                  className="absolute inset-0"
                >
                  {slide.image && (
                    <img
                      src={slide.image}
                      alt={titleText || "Bikri Bazar Editorial Showcase"}
                      className="w-full h-full object-cover"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Top Editorial Meta & Arrow Controls */}
            <div className="relative z-10 flex items-center justify-between p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0C0D10]/40 backdrop-blur-md border border-white/25 text-[11px] font-bold uppercase tracking-[0.18em] text-white shadow-xs hero-legible-soft">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-accentBright animate-gold-pulse" />
                <span>
                  {String(currentSlide + 1).padStart(2, "0")} /{" "}
                  {String(slides.length).padStart(2, "0")}
                </span>
                <span className="text-white/40">•</span>
                <span className="text-brand-accentBright">
                  {(lang === "bn" ? siteSettings?.siteNameBn : siteSettings?.siteName) || "BIKRI BAZAR"}
                </span>
              </div>

              {slides.length > 1 && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() =>
                      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    className="w-8 h-8 rounded-full bg-[#0C0D10]/40 hover:bg-white text-white hover:text-brand-primary backdrop-blur-md border border-white/25 flex items-center justify-center transition-all"
                    aria-label="Previous Slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                    className="w-8 h-8 rounded-full bg-[#0C0D10]/40 hover:bg-white text-white hover:text-brand-primary backdrop-blur-md border border-white/25 flex items-center justify-center transition-all"
                    aria-label="Next Slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Typography & CTAs */}
            <div className="relative z-10 p-6 sm:p-8 lg:p-10 max-w-2xl text-white mt-auto hero-legible">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`content-${slide.id || currentSlide}-${lang}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: LUXURY_EASE }}
                  className="space-y-3.5 sm:space-y-4"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-brand-accentBright">
                      {badgeText}
                    </span>
                    {tagText && (
                      <span className="text-xs text-stone-300 font-medium">
                        — {tagText}
                      </span>
                    )}
                  </div>

                  {titleText && (
                    <h1 className="font-serif-luxury text-[1.85rem] sm:text-[2.9rem] lg:text-[3.35rem] font-semibold text-white leading-[1.05] tracking-tight">
                      {titleText}
                    </h1>
                  )}

                  {subText && (
                    <p className="text-sm sm:text-[15px] text-stone-200 font-normal max-w-lg leading-relaxed line-clamp-2">
                      {subText}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-4">
                    <Link
                      href={`/products?cat=${encodeURIComponent(slide.category || "All Products")}`}
                      className="btn-sheen px-6 py-3 sm:px-7 sm:py-3.5 rounded-full bg-white hover:bg-brand-accentBright text-brand-primary font-semibold text-sm inline-flex items-center gap-2 shadow-lg transition-all duration-300 group"
                    >
                      <span>{ctaText}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    <a
                      href="#products"
                      className="text-sm font-semibold text-white/90 hover:text-brand-accentBright border-b border-white/30 hover:border-brand-accentBright pb-0.5 transition-colors inline-flex items-center gap-1"
                    >
                      <span>{t("exploreAll")}</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Live Slide Cadence Progress Bar */}
            {slides.length > 1 && (
              <div className="absolute bottom-0 inset-x-0 h-[3px] bg-white/10 z-20">
                <motion.div
                  key={`progress-${currentSlide}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 6, ease: "linear" }}
                  style={{ transformOrigin: "left" }}
                  className="h-full bg-brand-accentBright"
                />
              </div>
            )}
          </div>

          {/* RIGHT 4 COLS: EDITORIAL SPOTLIGHT + CHAPTER SWITCHER */}
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
            {/* Spotlight Featured Product Card */}
            {spotlightProduct && (
              <Link
                href={`/products/${spotlightProduct.id}`}
                className="group card-lift bg-white rounded-2xl border border-[#E6E2D8] hover:border-brand-accent/50 hover:shadow-luxury-lg p-4 flex flex-col justify-between gap-3 card-gold-top"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-accent">
                    {lang === "bn" ? "সিগনেচার পছন্দ" : "IN THE SPOTLIGHT"}
                  </span>
                  {spotlightDiscount > 0 && (
                    <span className="px-2.5 py-0.5 rounded-full bg-brand-primary text-white text-[11px] font-bold">
                      -{spotlightDiscount}%
                    </span>
                  )}
                </div>

                <div className="relative h-32 sm:h-36 rounded-2xl overflow-hidden bg-[#F3F1EC] ring-1 ring-black/5">
                  <img
                    src={spotlightProduct.image}
                    alt={lang === "bn" ? spotlightProduct.bengaliName : spotlightProduct.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  />
                </div>

                <div className="flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[11px] font-medium text-[#6E6D68] block truncate">
                      {spotlightProduct.category}
                    </span>
                    <h4 className="font-editorial text-[15px] font-bold text-[#0C0D10] group-hover:text-brand-primary truncate transition-colors mt-0.5">
                      {lang === "bn" ? spotlightProduct.bengaliName || spotlightProduct.name : spotlightProduct.name}
                    </h4>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-[15px] font-bold text-brand-primary">
                        {formatMoney(spotlightProduct.price)}
                      </span>
                      {spotlightProduct.originalPrice > spotlightProduct.price && (
                        <span className="text-xs text-[#6E6D68] line-through">
                          {formatMoney(spotlightProduct.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-[#FAF9F6] border border-[#E6E2D8] group-hover:bg-brand-primary group-hover:border-brand-primary group-hover:text-white flex items-center justify-center shrink-0 transition-colors">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            )}

            {/* Editorial Lookbook Chapter Selector */}
            <div className="bg-brand-primary text-white rounded-2xl p-4 flex flex-col justify-between gap-2.5 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-accentBright">
                  {lang === "bn" ? "সিজনাল এডিশন" : "EDITORIAL CHAPTERS"}
                </span>
                <span className="text-[11px] font-mono text-stone-400">
                  {slides.length} {lang === "bn" ? "স্লাইড" : "Stories"}
                </span>
              </div>

              <div className="space-y-1.5">
                {slides.slice(0, 3).map((s, idx) => {
                  const isActive = idx === currentSlide;
                  return (
                    <button
                      key={s.id || idx}
                      type="button"
                      onClick={() => setCurrentSlide(idx)}
                      className={`w-full flex items-center gap-2.5 p-1.5 rounded-xl text-left transition-all ${
                        isActive
                          ? "bg-white/15 border border-white/20 shadow-xs"
                          : "hover:bg-white/5 border border-transparent opacity-75 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={s.image}
                        alt={s.badgeEn || "Banner"}
                        className="w-9 h-9 rounded-lg object-cover shrink-0 bg-white/10"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-mono text-brand-accentBright block">
                          0{idx + 1} • {lang === "bn" ? s.badgeBn || s.badgeEn || "ব্যানার" : s.badgeEn || s.badgeBn || "Banner"}
                        </span>
                        <span className="text-[13px] font-semibold text-white truncate block">
                          {(lang === "bn" ? s.titleBn || s.titleEn : s.titleEn || s.titleBn) || s.category || (lang === "bn" ? "বিশেষ প্রদর্শনী" : "Editorial Showcase")}
                        </span>
                      </div>
                      <span
                        className={`w-1.5 h-1.5 rounded-full shrink-0 transition-all ${
                          isActive ? "bg-brand-accentBright scale-125" : "bg-white/25"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-stone-300">
                <span>{lang === "bn" ? "৬৪ জেলায় এক্সপ্রেস ডেলিভারি" : "Express Delivery across 64 Districts"}</span>
                <span className="text-brand-accentBright font-semibold">Open-Box COD</span>
              </div>
            </div>
          </div>
        </div>

        {/* ====================================================== */}
        {/* CURATED DEPARTMENTS EDITORIAL PHOTO STRIP              */}
        {/* ====================================================== */}
        <RevealSection y={16} className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent block">
                {lang === "bn" ? "ক্যাটাগরি নির্বাচন" : "CURATED DEPARTMENTS"}
              </span>
              <h3 className="font-editorial text-xl sm:text-2xl font-bold text-[#0C0D10] mt-1">
                {t("popularCategories")}
              </h3>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-brand-primary hover:text-brand-accent flex items-center gap-1 group transition-colors"
            >
              <span>{t("viewAll")}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
            {categoryMetaList.map((cat, idx) => {
              const isOddLastMobile =
                idx === categoryMetaList.length - 1 && categoryMetaList.length % 2 === 1;
              return (
                <Link
                  key={cat.id}
                  href={`/products?cat=${encodeURIComponent(cat.id)}`}
                  className={`group relative ${
                    isOddLastMobile ? "col-span-2 sm:col-span-1 aspect-[2.6/1] sm:aspect-[4/5]" : "aspect-[4/3] sm:aspect-[4/5]"
                  } rounded-xl sm:rounded-2xl overflow-hidden bg-[#F3F1EC] border border-[#E6E2D8] hover:border-brand-accent/60 hover:shadow-luxury transition-all duration-300 flex flex-col justify-between p-2.5 sm:p-3.5 text-left`}
                >
                <img
                  src={getCategoryImage(cat)}
                  alt={lang === "bn" ? cat.nameBn : cat.id}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] via-[#FAF9F6]/55 to-transparent" />

                <div className="relative z-10 flex items-center justify-between">
                  <span className="w-6 h-6 rounded-full bg-white/90 backdrop-blur-sm border border-[#E6E2D8] text-[10px] font-mono font-bold text-[#0C0D10] flex items-center justify-center shadow-xs">
                    0{idx + 1}
                  </span>
                  <span className="w-6 h-6 rounded-full bg-white/0 group-hover:bg-white/90 backdrop-blur-sm border border-transparent group-hover:border-[#E6E2D8] flex items-center justify-center shadow-xs transition-all">
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#0C0D10] opacity-0 group-hover:opacity-100 transition-all" />
                  </span>
                </div>

                <div className="relative z-10">
                  <span className="text-xs sm:text-[13px] font-bold text-[#0C0D10] block line-clamp-2 leading-snug">
                    {lang === "bn" ? cat.nameBn : cat.id}
                  </span>
                  <span className="text-[10px] sm:text-[11px] text-[#6E6D68] font-semibold block mt-0.5 line-clamp-1">
                    {cat.count}
                  </span>
                </div>
                </Link>
              );
            })}
          </div>
        </RevealSection>

        {/* ====================================================== */}
        {/* ARCHITECTURAL 4-PILLAR TRUST BAR                       */}
        {/* ====================================================== */}
        <RevealSection y={14}>
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-[#E6E2D8] divide-y sm:divide-y-0 lg:divide-x divide-[#E6E2D8] shadow-xs">
            <div className="flex items-center gap-3 p-3.5 sm:p-4 border-r lg:border-r-0 border-[#E6E2D8]">
              <Truck className="w-5 h-5 text-brand-primary shrink-0 stroke-[1.6]" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#0C0D10] truncate">{t("codTitle")}</h4>
                <p className="text-[11px] sm:text-xs text-[#6E6D68] line-clamp-1">{t("codDesc")}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4">
              <RotateCcw className="w-5 h-5 text-brand-accent shrink-0 stroke-[1.6]" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#0C0D10] truncate">{t("returnTitle")}</h4>
                <p className="text-[11px] sm:text-xs text-[#6E6D68] line-clamp-1">{t("returnDesc")}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4 border-r lg:border-r-0 border-[#E6E2D8]">
              <ShieldCheck className="w-5 h-5 text-brand-accent shrink-0 stroke-[1.6]" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#0C0D10] truncate">{t("authenticTitle")}</h4>
                <p className="text-[11px] sm:text-xs text-[#6E6D68] line-clamp-1">{t("authenticDesc")}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 sm:p-4">
              <Headphones className="w-5 h-5 text-brand-primary shrink-0 stroke-[1.6]" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-[13px] font-bold text-[#0C0D10] truncate">{t("supportTitle")}</h4>
                <p className="text-[11px] sm:text-xs text-[#6E6D68] line-clamp-1">{t("supportDesc")}</p>
              </div>
            </div>
          </div>
        </RevealSection>
      </div>
    </section>
  );
}
