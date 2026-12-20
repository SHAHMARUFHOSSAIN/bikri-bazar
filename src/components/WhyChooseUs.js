"use client";

import { ShieldCheck, Truck, Headphones, Sparkles } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function WhyChooseUs() {
  const { lang } = useLanguage();

  const pillars = [
    {
      icon: ShieldCheck,
      titleBn: "১০০% যাচাইকৃত অরিজিনাল পণ্য",
      titleEn: "100% Authentic Quality",
      descBn: "প্রতিটি পণ্য প্যাকেজিংয়ের আগে কঠোরভাবে কোয়ালিটি চেক করা হয়।",
      descEn: "Every single item undergoes strict quality verification before dispatch.",
    },
    {
      icon: Truck,
      titleBn: "সুপার ফাস্ট সারাদেশে ডেলিভারি",
      titleEn: "Express Nationwide Delivery",
      descBn: "ঢাকায় ২৪-৪৮ ঘণ্টা এবং সারাদেশে ২-৩ দিনে নিশ্চিত হোম ডেলিভারি।",
      descEn: "Fast 24-48h dispatch in Dhaka & 2-3 days to all 64 districts.",
    },
    {
      icon: Headphones,
      titleBn: "ডেডিকেটেড কাস্টমার সাপোর্ট",
      titleEn: "Dedicated Support Care",
      descBn: "কল, হোয়াটসঅ্যাপ ও মেসেঞ্জারে আমাদের টিম প্রতিদিন আপনার পাশে আছে।",
      descEn: "Our support team assists daily via Phone, WhatsApp, and live chat.",
    },
    {
      icon: Sparkles,
      titleBn: "নিরাপদ ক্যাশ অন ডেলিভারি",
      titleEn: "Zero-Risk Cash On Delivery",
      descBn: "পণ্য হাতে পেয়ে দেখে নিশ্চিত হয়ে সম্পূর্ণ মূল্য পরিশোধের সুবিধা।",
      descEn: "Inspect your order upon arrival before paying the rider.",
    },
  ];

  return (
    <section className="w-full bg-[#f2f2f2] py-12 sm:py-16 border-t border-[#e7e8eb]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fb5300]">
            {lang === "bn" ? "আমাদের প্রতিশ্রুতি" : "WHY CHOOSE BIKRI BAZAR"}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
            {lang === "bn" ? "আস্থার সাথে অনলাইন শপিং অভিজ্ঞতা" : "Crafted For Seamless Shopping"}
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-[#e7e8eb] hover:border-black p-6 rounded-none transition-colors space-y-3"
              >
                <div className="w-11 h-11 bg-black text-white flex items-center justify-center rounded-none">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-[#222222]">
                  {lang === "bn" ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-xs sm:text-sm text-[#3f4045] leading-relaxed">
                  {lang === "bn" ? item.descBn : item.descEn}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
