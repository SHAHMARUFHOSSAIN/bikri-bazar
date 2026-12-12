"use client";

import Link from "next/link";
import { useCMS } from "../context/CMSContext";
import { useLanguage } from "../context/LanguageContext";
import { ArrowRight } from "lucide-react";
import { LuxurySectionHeader, StaggerContainer, StaggerItem } from "./MotionPrimitives";

export default function TopBrandsSection() {
  const { lang } = useLanguage();
  const { brandsList } = useCMS();

  return (
    <section className="w-full overflow-x-clip py-12 sm:py-16 bg-[#FAF9F6]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-10 min-w-0">
        <LuxurySectionHeader
          eyebrow={lang === "bn" ? "১০০% অফিসিয়াল পার্টনারস" : "OFFICIAL PARTNER MAISONS"}
          title={lang === "bn" ? "সেরা ও বিশ্বস্ত ব্র্যান্ডসমূহ" : "Curated Global & Local Brands"}
          rightElement={
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:text-brand-accent group transition-colors"
            >
              <span>{lang === "bn" ? "সব ব্র্যান্ডস দেখুন" : "View All Partners"}</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Link>
          }
        />

        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {brandsList.map((brand, idx) => (
            <StaggerItem key={brand.id || brand.name || idx}>
              <Link
                href={`/products?q=${encodeURIComponent(brand.name)}`}
                className="group card-lift card-gold-top p-4 rounded-2xl bg-white border border-[#E6E2D8] hover:border-brand-accent/50 hover:shadow-luxury-lg flex flex-col items-center justify-center text-center gap-2.5 h-full"
              >
                <div className="w-16 h-16 sm:w-[74px] sm:h-[74px] rounded-full bg-[#F3F1EC] ring-1 ring-[#E6E2D8] p-1.5 flex items-center justify-center overflow-hidden group-hover:scale-105 group-hover:ring-brand-accent/40 transition-all">
                  {brand.logo ? (
                    <img
                      src={brand.logo}
                      alt={brand.name}
                      className="w-full h-full object-contain rounded-full opacity-95 group-hover:opacity-100 group-hover:scale-105 transition-all duration-300"
                      loading="lazy"
                    />
                  ) : (
                    <span className="font-editorial text-xl font-extrabold text-brand-primary">
                      {(brand.name || "B").charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-[13px] sm:text-sm text-[#0C0D10]">
                    {brand.name}
                  </h4>
                  <span className="text-[11px] text-[#6E6D68] block line-clamp-1 mt-0.5">
                    {brand.category}
                  </span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
