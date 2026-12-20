"use client";

import { useState, useEffect } from "react";
import { Quote } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const TESTIMONIALS = [
  {
    id: 1,
    quoteBn:
      "অর্ডার করার ২৪ ঘণ্টার মধ্যেই ঢাকা থেকে আমার হাতে পার্সেল পৌঁছে গেছে! প্রোডাক্টের ফিনিশিং ও কোয়ালিটি এক কথায় অসাধারণ, যা ছবিতে দেখেছি তার চেয়েও ভালো।",
    quoteEn:
      "Best online purchase I've made! The finish and packaging quality exceeded expectations, and nationwide delivery arrived faster than promised.",
    authorBn: "তানভীর আহমেদ • ধানমন্ডি, ঢাকা",
    authorEn: "Tanvir Ahmed - Dhanmondi, Dhaka",
  },
  {
    id: 2,
    quoteBn:
      "বিক্রি বাজারের কাস্টমার সাপোর্ট ও ক্যাশ অন ডেলিভারি সার্ভিস খুবই নির্ভরযোগ্য। পণ্য হাতে নিয়ে যাচাই করে পেমেন্ট করতে পেরেছি কোনো ঝামেলা ছাড়াই।",
    quoteEn:
      "Super reliable cash-on-delivery service and attentive support. Being able to verify the product upon delivery gives complete peace of mind!",
    authorBn: "সাবিনা ইয়াসমিন • নাসিরাবাদ, চট্টগ্রাম",
    authorEn: "Sabina Yasmin - Chattogram",
  },
  {
    id: 3,
    quoteBn:
      "প্রাইস অনুযায়ী প্রিমিয়াম কোয়ালিটি। ইতিমধ্যে পরিবার ও বন্ধুদের জন্য ৩ বার অর্ডার করেছি এবং প্রতিবারই নিখুঁত ডেলিভারি পেয়েছি।",
    quoteEn:
      "Genuinely premium quality for the price. I have already ordered three times for family and friends and every parcel arrived spotless!",
    authorBn: "রাফি ইসলাম • জিন্দাবাজার, সিলেট",
    authorEn: "Rafi Islam - Sylhet",
  },
];

export default function ReviewsSection() {
  const { lang } = useLanguage();
  const [active, setActive] = useState(0);

  useEffect(() => {
    const t = setInterval(() => {
      setActive((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 6000);
    return () => clearInterval(t);
  }, []);

  const current = TESTIMONIALS[active] || TESTIMONIALS[0];

  return (
    <section className="w-full bg-white py-14 sm:py-20 border-t border-[#e7e8eb]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 text-center space-y-6">
        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-black">
            {lang === "bn" ? "কাস্টমার রিভিউ" : "TESTIMONIAL"}
          </p>
        </div>

        <div className="flex justify-center">
          <Quote className="w-8 h-8 text-[#fb5300] opacity-80" />
        </div>

        <blockquote className="text-lg sm:text-2xl lg:text-[26px] font-semibold text-[#222222] leading-relaxed max-w-3xl mx-auto">
          &ldquo;{lang === "bn" ? current.quoteBn : current.quoteEn}&rdquo;
        </blockquote>

        <div className="pt-1">
          <span className="inline-block bg-[#f2f2f2] text-black font-bold text-xs sm:text-sm px-5 py-2.5 rounded-none tracking-wide">
            {lang === "bn" ? current.authorBn : current.authorEn}
          </span>
        </div>

        {/* Miona Dot Switcher */}
        <div className="flex items-center justify-center gap-2.5 pt-2">
          {TESTIMONIALS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActive(idx)}
              aria-label={`Testimonial ${idx + 1}`}
              className={`h-2 transition-all rounded-none ${
                idx === active ? "w-7 bg-[#fb5300]" : "w-2 bg-[#d4d4d4] hover:bg-black"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
