"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { LuxurySectionHeader, LUXURY_EASE } from "./MotionPrimitives";

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState(0);
  const { lang } = useLanguage();

  const faqs = [
    {
      q: lang === "bn" ? "বিক্রি বাজার থেকে কীভাবে অর্ডার করব?" : "How do I place an order on Bikri Bazar?",
      a: lang === "bn"
        ? "আপনার পছন্দের পণ্য সিলেক্ট করে 'Add to Cart' বা 'Buy Now' ক্লিক করুন। এরপর আপনার নাম, মোবাইল নম্বর এবং ঠিকানা দিয়ে 'Confirm Order' করলেই অর্ডার নিশ্চিত হয়ে যাবে।"
        : "Select your desired piece, choose any variants, and click 'Add to Bag' or 'Buy Now'. Complete your shipping details and choose Cash on Delivery or bKash at checkout."
    },
    {
      q: lang === "bn" ? "ডেলিভারি চার্জ কত এবং কত দিনে পাওয়া যাবে?" : "What are the delivery charges and timelines?",
      a: lang === "bn"
        ? "ঢাকা সিটির ভেতরে ডেলিভারি চার্জ মাত্র ৬০ টাকা (২৪-৪৮ ঘণ্টার মধ্যে ডেলিভারি) এবং ঢাকা সিটির বাইরে ১২০ টাকা (২-৩ কার্যদিবস)। ১,৫০০ টাকার বেশি অর্ডারে সম্পূর্ণ ফ্রি ডেলিভারি!"
        : "Inside Dhaka City is ৳60 (24–48 hours), and nationwide outside Dhaka is ৳120 (2–3 business days). Orders of ৳1,500 or above enjoy complimentary delivery."
    },
    {
      q: lang === "bn" ? "পণ্য দেখে চেক করে টাকা দেওয়ার সুযোগ আছে কি?" : "Can I inspect the parcel before paying?",
      a: lang === "bn"
        ? "হ্যাঁ, ১০০% ক্যাশ অন ডেলিভারি সুবিধা রয়েছে। ডেলিভারি ম্যানের সামনে পার্সেল খুলে চেক করে নিশ্চিন্তে পণ্যের মূল্য পরিশোধ করতে পারবেন।"
        : "Yes. Open-box Cash on Delivery is available across Bangladesh so you can verify your parcel upon arrival."
    },
    {
      q: lang === "bn" ? "পণ্য পছন্দ না হলে বা কোনো সমস্যা থাকলে কীভাবে রিটার্ন করব?" : "How can I return or exchange a product?",
      a: lang === "bn"
        ? "পণ্যে কোনো সমস্যা বা ত্রুটি থাকলে ডেলিভারির ৭ দিনের মধ্যে আমাদের হটলাইনে কল দিন বা হোয়াটসঅ্যাপে জানান। আমরা দ্রুত রিপ্লেসমেন্ট অথবা রিফান্ড নিশ্চিত করব।"
        : "Notify our concierge hotline (09612-000777) or WhatsApp within 7 days of delivery for an effortless pickup, size exchange, or full refund."
    }
  ];

  return (
    <section id="faq" className="w-full py-12 sm:py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        <LuxurySectionHeader
          align="center"
          eyebrow={lang === "bn" ? "প্রয়োজনীয় প্রশ্নোত্তর" : "CLIENT ASSISTANCE"}
          title={lang === "bn" ? "সচরাচর জিজ্ঞাসিত প্রশ্নাবলী" : "Frequently Asked Questions"}
          subtitle={
            lang === "bn"
              ? "বিক্রি বাজারে অর্ডার, ডেলিভারি ও রিটার্ন সংক্রান্ত তথ্য"
              : "Everything you need to know about ordering, delivery, and returns"
          }
        />

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className={`rounded-2xl border transition-colors overflow-hidden ${
                  isOpen ? "bg-white border-brand-primary/35 shadow-xs" : "bg-white/70 border-[#E6E2D8] hover:bg-white"
                }`}
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 sm:px-6 py-4 sm:py-[18px] text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#0C0D10]"
                  aria-expanded={isOpen}
                >
                  <span className={isOpen ? "text-brand-primary" : ""}>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 shrink-0 ${
                      isOpen ? "rotate-180 text-brand-accent" : "text-[#0C0D10]"
                    }`}
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: LUXURY_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 pt-1 text-sm text-[#6E6D68] leading-relaxed border-t border-[#E6E2D8]/60">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
