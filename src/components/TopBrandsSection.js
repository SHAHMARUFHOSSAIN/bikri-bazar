"use client";

import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";

export default function TopBrandsSection() {
  const { lang } = useLanguage();
  const { brandsList } = useCMS();

  if (!Array.isArray(brandsList) || brandsList.length === 0) return null;

  return (
    <section className="w-full bg-[#f7f7f7] py-10 sm:py-12 border-t border-[#e7e8eb]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-6">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fb5300]">
            {lang === "bn" ? "অফিশিয়াল পার্টনার্স" : "OFFICIAL PARTNERS"}
          </p>
          <h3 className="text-xl sm:text-2xl font-bold text-[#222222] tracking-tight">
            {lang === "bn" ? "জনপ্রিয় ও বিশ্বস্ত ব্র্যান্ডসমূহ" : "Featured Brands"}
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {brandsList.slice(0, 12).map((brand) => (
            <Link
              key={brand.id || brand.name}
              href={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="group bg-white border border-[#e7e8eb] hover:border-black p-4 flex flex-col items-center justify-center text-center rounded-none transition-colors"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 bg-[#f7f7f7] border border-[#f0f0f0] mb-2.5 flex items-center justify-center overflow-hidden">
                {brand.logo ? (
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' fill='%23f2f2f2'/%3E%3Ctext x='50%25' y='52%25' dominant-baseline='middle' text-anchor='middle' fill='%23222' font-family='sans-serif' font-weight='bold' font-size='22'%3E" + encodeURIComponent((brand.name || "BB").slice(0, 2).toUpperCase()) + "%3C/text%3E%3C/svg%3E";
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <span className="text-base font-extrabold uppercase tracking-wider text-[#222222]">
                    {(brand.name || "BB").slice(0, 2)}
                  </span>
                )}
              </div>
              <span className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-black group-hover:text-[#fb5300] transition-colors">
                {brand.name}
              </span>
              {brand.category && (
                <span className="text-[10px] text-[#6E6D68] mt-0.5 truncate max-w-full">
                  {brand.category}
                </span>
              )}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
