"use client";

import { useState, useEffect } from "react";
import { Sparkles, Zap, ArrowRight } from "lucide-react";
import Link from "next/link";
import ProductCard from "./ProductCard";
import { useLanguage } from "../context/LanguageContext";
import { RevealSection } from "./MotionPrimitives";

export default function FeaturedCurations({ products, onAddToCart, onQuickView }) {
  const { lang, t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    hours: 14,
    minutes: 36,
    seconds: 48
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const dealProducts = products.filter((p) => p.isTrending || p.isBestSeller).slice(0, 4);

  return (
    <section className="w-full overflow-x-clip py-10 sm:py-16 bg-white border-y border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-w-0">
        {/* Editorial Brand-Primary Drop Header */}
        <RevealSection>
          <div className="bg-brand-primary text-white rounded-3xl p-5 sm:p-9 shadow-premium-lg mb-6 sm:mb-9 flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6 relative overflow-hidden transition-colors duration-300">
            {/* Ambient gold glow */}
            <div className="aurora-glow -top-24 -right-10 w-72 h-72 opacity-70" />
            <div className="space-y-2 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-2 text-brand-accentBright text-[11px] font-bold uppercase tracking-[0.22em]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{t("flashSaleTitle")}</span>
              </div>
              <h3 className="font-serif-luxury text-2xl sm:text-3xl lg:text-[2.4rem] font-semibold tracking-tight text-white">
                {t("flashSaleSub")}
              </h3>
              <p className="text-[13px] sm:text-sm text-stone-300 font-normal max-w-xl">
                {t("flashSaleNote")}
              </p>
            </div>

            {/* Minimalist Tabular Countdown Clock */}
            <div className="flex items-center gap-2.5 sm:gap-4 bg-white/5 backdrop-blur-md px-4 py-3 sm:px-5 sm:py-4 rounded-2xl border border-white/10 shrink-0 relative z-10">
              <div className="text-center min-w-[38px] sm:min-w-[44px]">
                <span className="block text-xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {String(timeLeft.hours).padStart(2, "0")}
                </span>
                <span className="text-[9px] text-brand-accentBright font-semibold uppercase tracking-widest">{t("hours")}</span>
              </div>
              <span className="text-lg sm:text-xl font-light text-stone-400 mb-3">:</span>
              <div className="text-center min-w-[38px] sm:min-w-[44px]">
                <span className="block text-xl sm:text-3xl font-bold font-mono tabular-nums text-white">
                  {String(timeLeft.minutes).padStart(2, "0")}
                </span>
                <span className="text-[9px] text-brand-accentBright font-semibold uppercase tracking-widest">{t("minutes")}</span>
              </div>
              <span className="text-lg sm:text-xl font-light text-stone-400 mb-3">:</span>
              <div className="text-center min-w-[38px] sm:min-w-[44px]">
                <span className="block text-xl sm:text-3xl font-bold font-mono tabular-nums text-brand-accentBright">
                  {String(timeLeft.seconds).padStart(2, "0")}
                </span>
                <span className="text-[9px] text-brand-accentBright font-semibold uppercase tracking-widest">{t("seconds")}</span>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* 4 Curated Deal Products Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-5">
          {dealProducts.map((product) => (
            <div key={product.id} className="relative flex flex-col">
              <ProductCard
                product={product}
                onAddToCart={onAddToCart}
                onQuickView={onQuickView}
              />
              {/* Subtle Stock Allocation Bar */}
              <div className="mt-2.5 px-1">
                <div className="flex justify-between text-[11px] font-medium text-[#6E6D68] mb-1">
                  <span className="text-[#0C0D10] font-semibold flex items-center gap-1">
                    <Zap className="w-3 h-3 text-brand-accent" />
                    {t("sellingFast")}
                  </span>
                  <span>{t("stockText")} {product.stock}</span>
                </div>
                <div className="w-full bg-[#F3F1EC] h-1 rounded-full overflow-hidden">
                  <div
                    className="bg-brand-primary h-full rounded-full transition-colors"
                    style={{ width: `${Math.min(100, Math.max(30, 100 - (product.stock || 20) * 1.4))}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-primary hover:text-brand-accent transition-colors group"
          >
            <span>{lang === "bn" ? "সব ডিল ও কালেকশন দেখুন" : "View All Limited Drops"}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
}
