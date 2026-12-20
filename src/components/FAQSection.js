"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";

const DEFAULT_FAQS = [
  {
    qBn: "ক্যাশ অন ডেলিভারি (COD) কিভাবে কাজ করে?",
    qEn: "How does Cash On Delivery work?",
    aBn: "অর্ডার করার সময় ডেলিভারি চার্জ ছাড়া অগ্রিম কোনো টাকা দিতে হয় না (অথবা প্রয়োজনে শুধু ডেলিভারি চার্জ)। ডেলিভারিম্যানের কাছ থেকে পণ্য বুঝে পেয়ে সম্পূর্ণ মূল্য পরিশোধ করবেন।",
    aEn: "Place your order directly online without paying upfront. Pay the full invoice to the delivery rider only after receiving your parcel.",
  },
  {
    qBn: "ডেলিভারি পেতে কতদিন সময় লাগে?",
    qEn: "How fast is nationwide delivery?",
    aBn: "ঢাকা সিটির ভেতরে সাধারণত ২৪-৪৮ ঘণ্টা এবং ঢাকার বাইরে সারা বাংলাদেশে ২-৩ কার্যদিবসের মধ্যে পার্সেল পৌঁছে যায়।",
    aEn: "Orders inside Dhaka arrive within 24–48 hours, and nationwide district deliveries take 2–3 business days.",
  },
  {
    qBn: "পণ্য পছন্দ না হলে বা সমস্যা থাকলে কি রিটার্ন করা যাবে?",
    qEn: "What is your return & replacement policy?",
    aBn: "পণ্য রিসিভ করার ৭ দিনের মধ্যে কোনো ত্রুটি থাকলে বা ভুল পণ্য পেলে সম্পূর্ণ ফ্রিতে রিপ্লেসমেন্ট বা রিটার্ন সুবিধা পাবেন।",
    aEn: "If your item arrives damaged or differs from your order, you can request a free replacement or return within 7 days.",
  },
  {
    qBn: "অর্ডার করার পর পার্সেল কোথায় আছে কিভাবে দেখবো?",
    qEn: "How can I track my order?",
    aBn: "আমাদের ওয়েবসাইটের 'Order Track' পেজে আপনার অর্ডার আইডি (যেমন BB-123456) বা ফোন নম্বর দিয়ে লাইভ পার্সেল আপডেট দেখতে পারবেন।",
    aEn: "Visit our Track Order page and enter your Order ID or phone number to see real-time courier status updates.",
  },
];

export default function FAQSection() {
  const { lang } = useLanguage();
  const { faqsList } = useCMS();
  const [openIndex, setOpenIndex] = useState(0);

  const items =
    Array.isArray(faqsList) && faqsList.length > 0
      ? faqsList.map((f) => ({
          qBn: f.questionBn || f.question,
          qEn: f.question || f.questionBn,
          aBn: f.answerBn || f.answer,
          aEn: f.answer || f.answerBn,
        }))
      : DEFAULT_FAQS;

  return (
    <section className="w-full bg-white py-12 sm:py-16 border-t border-[#e7e8eb]">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#fb5300]">
            {lang === "bn" ? "সাধারণ জিজ্ঞাসা" : "FREQUENTLY ASKED"}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#222222] tracking-tight">
            {lang === "bn" ? "সচরাচর জিজ্ঞাসিত প্রশ্ন ও উত্তর" : "Questions & Answers"}
          </h2>
        </div>

        <div className="divide-y divide-[#e7e8eb] border-y border-[#e7e8eb]">
          {items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={idx} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full py-5 px-2 sm:px-4 flex items-center justify-between gap-4 text-left group"
                >
                  <span
                    className={`text-sm sm:text-base font-bold transition-colors ${
                      isOpen ? "text-[#fb5300]" : "text-[#222222] group-hover:text-[#fb5300]"
                    }`}
                  >
                    {lang === "bn" ? item.qBn : item.qEn}
                  </span>
                  <span className="w-7 h-7 border border-[#e7e8eb] flex items-center justify-center shrink-0 text-black">
                    {isOpen ? <Minus className="w-4 h-4 text-[#fb5300]" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>
                {isOpen && (
                  <div className="px-2 sm:px-4 pb-5 text-xs sm:text-sm text-[#3f4045] leading-relaxed">
                    {lang === "bn" ? item.aBn : item.aEn}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
