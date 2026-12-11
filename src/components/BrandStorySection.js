"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass, ShieldCheck, Globe2 } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { RevealSection, LUXURY_EASE } from "./MotionPrimitives";

export default function BrandStorySection() {
  const { lang } = useLanguage();

  const metrics = [
    {
      value: "64",
      label: lang === "bn" ? "জেলায় হোম ডেলিভারি" : "Districts Covered",
    },
    {
      value: "100%",
      label: lang === "bn" ? "অথেনটিক গ্যারান্টি" : "Verified Authentic",
    },
    {
      value: "4.9★",
      label: lang === "bn" ? "গ্রাহক সন্তুষ্টি" : "Customer Rating",
    },
  ];

  return (
    <section className="w-full overflow-x-clip py-12 sm:py-20 bg-[#FAF9F6] border-t border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-w-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Editorial Imagery Composition */}
          <RevealSection className="lg:col-span-6 relative">
            <div className="relative rounded-3xl overflow-hidden aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] bg-[#F3F1EC] shadow-luxury">
              <motion.img
                initial={{ scale: 1.08 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, ease: LUXURY_EASE }}
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1000&q=80"
                alt="Bikri Bazar Curated Craftsmanship"
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0D10]/70 via-transparent to-transparent" />

              {/* Editorial Floating Caption Card */}
              <div className="absolute bottom-5 left-5 right-5 p-5 rounded-2xl bg-white/90 backdrop-blur-xl border border-white/60 shadow-lg flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
                    {lang === "bn" ? "বিক্রি বাজার এডিটোরিয়াল" : "THE BIKRI BAZAR STANDARD"}
                  </span>
                  <p className="text-xs sm:text-sm font-bold text-[#0C0D10] mt-0.5">
                    {lang === "bn"
                      ? "আধুনিক প্রযুক্তি ও ঐতিহ্যের অনন্য মেলবন্ধন"
                      : "Curated Global Tech & Local Artisanal Craft"}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-full bg-brand-primary text-white flex items-center justify-center shrink-0">
                  <Compass className="w-4 h-4 text-brand-accentBright" />
                </div>
              </div>
            </div>
          </RevealSection>

          {/* Right: Editorial Storytelling Copy */}
          <RevealSection delay={0.12} className="lg:col-span-6 space-y-6 sm:space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent">
                <span className="w-6 h-[1px] bg-brand-accent" />
                <span>{lang === "bn" ? "আমাদের দর্শন ও মান" : "CRAFTED FOR MODERN BANGLADESH"}</span>
              </div>

              <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10] leading-[1.08] tracking-tight">
                {lang === "bn"
                  ? "প্রতিটি পণ্যে নিখুঁত মান, আভিজাত্য এবং বিশ্বাসের প্রতিশ্রুতি"
                  : "Everyday Luxury, Curated with Uncompromising Care."}
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#6E6D68] leading-relaxed font-normal">
              {lang === "bn"
                ? "বিক্রি বাজার বিশ্বাস করে অনলাইন কেনাকাটা হওয়া উচিত নির্ভেজাল ও আনন্দদায়ক। লেটেস্ট স্মার্ট গ্যাজেট থেকে শুরু করে ঢাকার তাঁতের নিখুঁত ফ্যাশন এবং সুন্দরবনের খাঁটি অর্গানিক পণ্য—প্রতিটি আইটেম কঠোর মান যাচাইয়ের পর আপনার দরজায় পৌঁছে দেওয়া হয়।"
                : "At Bikri Bazar, we elevate everyday shopping across Bangladesh into an effortless ritual. Every flagship gadget, handloom garment, and pure organic harvest undergoes multi-stage authentication before leaving our Dhaka studio."}
            </p>

            {/* Minimalist Key Metrics */}
            <div className="grid grid-cols-3 gap-4 py-6 border-y border-[#E6E2D8]">
              {metrics.map((m, idx) => (
                <div key={idx}>
                  <span className="font-editorial text-2xl sm:text-3xl font-bold text-brand-primary block">
                    {m.value}
                  </span>
                  <span className="text-[11px] font-medium text-[#6E6D68] mt-1 block">
                    {m.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Dual Highlights */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-[#E6E2D8]">
                <ShieldCheck className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0C0D10]">
                    {lang === "bn" ? "ওপেন-বক্স যাচাই সুবিধা" : "Open-Box Inspection"}
                  </h4>
                  <p className="text-[#6E6D68] mt-1 leading-relaxed">
                    {lang === "bn"
                      ? "পার্সেল খুলে পণ্যের মান যাচাই করে তারপর মূল্য পরিশোধ করুন।"
                      : "Verify authenticity upon arrival before paying at your doorstep."}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-white border border-[#E6E2D8]">
                <Globe2 className="w-5 h-5 text-brand-accent shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-[#0C0D10]">
                    {lang === "bn" ? "সারা দেশে এক্সপ্রেস নেটওয়ার্ক" : "Express Courier Dispatch"}
                  </h4>
                  <p className="text-[#6E6D68] mt-1 leading-relaxed">
                    {lang === "bn"
                      ? "পাঠাও এবং স্টেডফাস্ট-এর মাধ্যমে নিরাপদ ও দ্রুত ডেলিভারি।"
                      : "Tracked priority dispatch via Pathao & Steadfast Logistics."}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white text-xs font-semibold tracking-wide transition-all group shadow-sm"
              >
                <span>{lang === "bn" ? "আমাদের গল্প জানুন" : "Discover Our Story"}</span>
                <ArrowRight className="w-4 h-4 text-brand-accentBright group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full border border-brand-primary/25 hover:border-brand-primary text-brand-primary text-xs font-semibold tracking-wide transition-all bg-white"
              >
                <span>{lang === "bn" ? "সব কালেকশন দেখুন" : "Browse Catalog"}</span>
              </Link>
            </div>
          </RevealSection>
        </div>
      </div>
    </section>
  );
}
