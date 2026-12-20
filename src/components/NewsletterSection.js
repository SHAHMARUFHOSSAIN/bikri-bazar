"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowRight, Tag } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { initialProducts } from "../lib/data";

export default function NewsletterSection() {
  const { lang } = useLanguage();
  const { siteSettings } = useCMS();
  const [galleryProducts, setGalleryProducts] = useState(initialProducts.slice(0, 5));

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.products) && d.products.length > 0) {
          setGalleryProducts(d.products.slice(0, 5));
        }
      })
      .catch(() => {});
  }, []);

  const coupon = siteSettings?.couponCode || "BIKRI10";
  const discount = siteSettings?.couponDiscount || 10;

  return (
    <section className="w-full bg-white border-t border-[#e7e8eb]">
      {/* Miona "@ Insta Gallery" Visual 5-Tile Showcase */}
      <div className="max-w-[1440px] mx-auto px-3 sm:px-8 py-12 sm:py-16 space-y-8">
        <div className="text-center space-y-1.5">
          <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
            {lang === "bn" ? "@ গ্যালারি ও স্টাইল" : "@ Style Gallery"}
          </h2>
          <p className="text-xs sm:text-sm text-[#3f4045]">
            {lang === "bn"
              ? `আমাদের সাথে শেয়ার করুন #bikribazar • কুপন কোডে ${discount}% ছাড়: ${coupon}`
              : `Follow & shop our latest highlights • Use code ${coupon} for ${discount}% OFF`}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4">
          {galleryProducts.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.id}`}
              className="group relative aspect-square bg-[#f2f2f2] overflow-hidden rounded-none block"
            >
              <img
                src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80"}
                alt={item.name}
                onError={(e) => {
                  const fb = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80";
                  if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
                }}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-3 opacity-0 group-hover:opacity-100">
                <span className="text-white text-xs font-bold uppercase tracking-wider line-clamp-1">
                  {lang === "bn" ? item.bengaliName || item.name : item.name}
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Clean High-Contrast Coupon Callout Bar */}
        <div className="bg-black text-white p-6 sm:p-10 rounded-none flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#fb5300]">
              <Tag className="w-3.5 h-3.5" />
              <span>{lang === "bn" ? "স্পেশাল ডিসকাউন্ট অফার" : "EXCLUSIVE WELCOME OFFER"}</span>
            </div>
            <h3 className="text-xl sm:text-3xl font-bold tracking-tight text-white">
              {lang === "bn"
                ? `চেকআউটে "${coupon}" কোড ব্যবহারে পান ${discount}% ইনস্ট্যান্ট ডিসকাউন্ট!`
                : `Get ${discount}% Instant Discount With Code "${coupon}"`}
            </h3>
          </div>

          <Link
            href="/checkout"
            className="bg-[#fb5300] hover:bg-white hover:text-black text-white px-7 py-3.5 text-xs sm:text-sm font-bold uppercase tracking-[0.15em] rounded-none transition-colors inline-flex items-center gap-2 shrink-0"
          >
            <span>{lang === "bn" ? "অর্ডার করুন এখনই" : "Claim & Checkout"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
