"use client";

import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { RevealSection, StaggerContainer, StaggerItem } from "../../components/MotionPrimitives";
import { RotateCcw, ShieldCheck, CheckCircle2, Phone } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function ReturnsPolicyPage() {
  const { lang, t } = useLanguage();

  const steps = [
    {
      num: "১",
      numEn: "01",
      title: lang === "bn" ? "হটলাইনে কল বা হোয়াটসঅ্যাপে জানান" : "Contact Hotline or WhatsApp",
      desc: lang === "bn"
        ? "পণ্য হাতে পাওয়ার ৭ দিনের মধ্যে আমাদের সাপোর্ট টিমকে (09612-000777) সমস্যা জানান।"
        : "Notify our concierge support (09612-000777) within 7 days of receiving your parcel."
    },
    {
      num: "২",
      numEn: "02",
      title: lang === "bn" ? "সমস্যার ছবি বা ভিডিও শেয়ার করুন" : "Share Photos or Video",
      desc: lang === "bn"
        ? "ত্রুটিযুক্ত বা সাইজে অমিল পণ্যের ছবি আমাদের হোয়াটসঅ্যাপে শেয়ার করুন।"
        : "Share clear photos or a short unboxing clip highlighting the issue."
    },
    {
      num: "৩",
      numEn: "03",
      title: lang === "bn" ? "ফ্রি পিক-আপ ও এক্সচেঞ্জ" : "Complimentary Pick-Up",
      desc: lang === "bn"
        ? "আমাদের ডেলিভারি পার্টনার আপনার ঠিকানা থেকে পার্সেলটি রিসিভ করবে।"
        : "Our courier partner collects the package directly from your doorstep."
    },
    {
      num: "৪",
      numEn: "04",
      title: lang === "bn" ? "রিপ্লেসমেন্ট অথবা ১০০% রিফান্ড" : "Replacement or Refund",
      desc: lang === "bn"
        ? "আপনার পছন্দ অনুযায়ী নতুন পণ্য পাঠানো হবে অথবা বিকাশ/নগদে টাকা রিফান্ড করা হবে।"
        : "Receive an immediate replacement or full refund via bKash / Nagad."
    }
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 flex-1 w-full space-y-12">
        <LuxuryBreadcrumb items={[{ label: t("returns") }]} />

        <RevealSection className="text-center max-w-3xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent">
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "গ্রাহকবান্ধব সেবা নীতি" : "CLIENT CARE POLICY"}</span>
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10] tracking-tight">
            {lang === "bn" ? "৭ দিনের সহজ রিটার্ন ও এক্সচেঞ্জ পলিসি" : "7-Day Effortless Returns"}
          </h1>
          <p className="text-[13px] sm:text-base text-[#6E6D68] leading-relaxed">
            {lang === "bn"
              ? "বিক্রি বাজারে আপনার কেনাকাটা শতভাগ নিরাপদ ও ঝুঁকিমুক্ত। পণ্য পছন্দ না হলে বা সাইজে সমস্যা থাকলে সহজেই রিটার্ন বা এক্সচেঞ্জ করতে পারবেন।"
              : "Shop with complete confidence. If any item has a defect or size mismatch, we guarantee seamless returns and exchanges within 7 days."}
          </p>
        </RevealSection>

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((st, idx) => (
            <StaggerItem key={idx}>
              <div className="bg-white p-6 rounded-3xl border border-[#E6E2D8] hover:border-brand-primary/35 transition-colors flex flex-col justify-between h-full">
                <div>
                  <span className="w-10 h-10 rounded-full bg-brand-primary text-brand-accentBright font-mono font-bold text-[13px] flex items-center justify-center mb-5">
                    {lang === "bn" ? st.num : st.numEn}
                  </span>
                  <h3 className="font-editorial text-base font-bold text-[#0C0D10] mb-2">
                    {st.title}
                  </h3>
                  <p className="text-[13px] text-[#6E6D68] leading-relaxed">
                    {st.desc}
                  </p>
                </div>
                <div className="mt-5 pt-3 border-t border-[#E6E2D8] flex items-center gap-1.5 text-xs font-semibold text-[#153E2F]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "১০০% সমাধান" : "Guaranteed Resolution"}</span>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-[#E6E2D8] max-w-4xl mx-auto space-y-6">
          <h3 className="font-editorial text-xl font-bold text-[#0C0D10] flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-accent" />
            <span>{lang === "bn" ? "রিটার্ন বা এক্সচেঞ্জের শর্তাবলী" : "Return & Exchange Eligibility"}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px] text-[#6E6D68]">
            <div className="p-4 bg-[#FAF9F6] border border-[#E6E2D8] rounded-2xl space-y-1">
              <strong className="text-[#0C0D10] block font-bold">
                {lang === "bn" ? "১. মূল প্যাকেজিং ও ট্যাগ" : "1. Original Packaging"}
              </strong>
              <p>{lang === "bn" ? "পণ্যটি অক্ষত বক্সে এবং মূল ট্যাগ সহ ফেরত দিতে হবে।" : "Item must be returned with its original retail packaging and tags intact."}</p>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E6E2D8] rounded-2xl space-y-1">
              <strong className="text-[#0C0D10] block font-bold">
                {lang === "bn" ? "২. ৭ দিনের সময়সীমা" : "2. 7-Day Window"}
              </strong>
              <p>{lang === "bn" ? "ডেলিভারি পাওয়ার পরবর্তী ৭ দিনের মধ্যে ক্লেইম জানাতে হবে।" : "Requests must be initiated within 7 calendar days of delivery."}</p>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E6E2D8] rounded-2xl space-y-1">
              <strong className="text-[#0C0D10] block font-bold">
                {lang === "bn" ? "৩. বিনামূল্যে রিপ্লেসমেন্ট" : "3. Complimentary Replacement"}
              </strong>
              <p>{lang === "bn" ? "পণ্যে ফ্যাক্টরি ত্রুটি থাকলে কোনো বাড়তি ডেলিভারি ফি নেওয়া হবে না।" : "Zero return courier fee for defective or incorrect items."}</p>
            </div>

            <div className="p-4 bg-[#FAF9F6] border border-[#E6E2D8] rounded-2xl space-y-1">
              <strong className="text-[#0C0D10] block font-bold">
                {lang === "bn" ? "৪. দ্রুত রিফান্ড প্রদান" : "4. Express Refund"}
              </strong>
              <p>{lang === "bn" ? "পণ্য রিসিভ করার ২৪-৪৮ ঘণ্টার মধ্যে বিকাশ/নগদে টাকা রিফান্ড করা হয়।" : "Refunds are settled to bKash or Nagad within 24–48 hours."}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E6E2D8] flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-[13px] text-[#6E6D68] font-medium flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-brand-accent" />
              <span>{lang === "bn" ? "যেকোনো সহায়তায় কল করুন: 09612-000777" : "Concierge Hotline: 09612-000777"}</span>
            </span>

            <Link
              href="/contact"
              className="px-7 py-3 rounded-full bg-brand-primary text-white text-[13px] font-semibold hover:bg-brand-primary/90 transition-all"
            >
              {t("contactUs")}
            </Link>
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}
