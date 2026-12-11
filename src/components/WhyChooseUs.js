"use client";

import { Truck, RotateCcw, ShieldCheck, Headphones, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { LuxurySectionHeader, StaggerContainer, StaggerItem } from "./MotionPrimitives";

export default function WhyChooseUs() {
  const { lang } = useLanguage();

  const trustItems = [
    {
      icon: Truck,
      title: lang === "bn" ? "ক্যাশ অন ডেলিভারি সারা বাংলাদেশে" : "Nationwide Cash on Delivery",
      desc: lang === "bn" ? "পণ্য হাতে পেয়ে চেক করে সম্পূর্ণ নিশ্চিন্তে পেমেন্ট করুন।" : "Inspect every parcel upon doorstep delivery before paying."
    },
    {
      icon: RotateCcw,
      title: lang === "bn" ? "৭ দিনের সহজ রিটার্ন পলিসি" : "7-Day Effortless Returns",
      desc: lang === "bn" ? "পণ্যে কোনো ত্রুটি বা সমস্যা থাকলে দ্রুত রিপ্লেসমেন্ট সুবিধা।" : "Immediate pickup and replacement guarantee if any defect is found."
    },
    {
      icon: ShieldCheck,
      title: lang === "bn" ? "১০০% জেনুইন অরিজিনাল পণ্য" : "100% Authenticated Quality",
      desc: lang === "bn" ? "প্রতিটি পণ্য মান যাচাই করে সর্বোত্তম মূল্যে সরবরাহ করা হয়।" : "Multi-point quality audits directly from official makers."
    },
    {
      icon: Headphones,
      title: lang === "bn" ? "২৪/৭ সার্বক্ষণিক কাস্টমার কেয়ার" : "Dedicated Concierge Support",
      desc: lang === "bn" ? "অর্ডার বা যেকোনো প্রয়োজনে হটলাইন (০৯৬১২-০০০৭৭৭) সেবা।" : "24/7 hotline and live WhatsApp assistance across 64 districts."
    }
  ];

  return (
    <section className="w-full overflow-x-clip py-12 sm:py-20 bg-[#F3F1EC] border-y border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 min-w-0">
        <LuxurySectionHeader
          align="center"
          eyebrow={lang === "bn" ? "আমাদের প্রতিশ্রুতি" : "THE BIKRI BAZAR PROMISE"}
          title={lang === "bn" ? "কেন বিক্রি বাজার থেকে কেনাকাটা করবেন?" : "Built Around Trust & Craftsmanship"}
          subtitle={
            lang === "bn"
              ? "অনলাইন শপিংকে আমরা করেছি শতভাগ নিরাপদ, সহজ এবং গ্রাহকবান্ধব"
              : "Every detail of your shopping experience is engineered for reliability and peace of mind"
          }
        />

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {trustItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <StaggerItem key={idx}>
                <div className="bg-white p-7 rounded-3xl border border-[#E6E2D8] hover:border-brand-primary/40 hover:shadow-luxury transition-all group h-full flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] text-brand-primary flex items-center justify-center mb-6 group-hover:bg-brand-primary group-hover:text-brand-accentBright transition-all duration-300">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-editorial text-base font-bold text-[#0C0D10] mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6E6D68] leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E6E2D8] flex items-center gap-1.5 text-[11px] font-semibold text-brand-accent">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{lang === "bn" ? "যাচাইকৃত সুবিধা" : "Verified Standard"}</span>
                  </div>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
}
