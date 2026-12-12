"use client";

import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { RevealSection } from "../../components/MotionPrimitives";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";

export default function AboutPage() {
  const { lang, t } = useLanguage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 flex-1 w-full space-y-12">
        <LuxuryBreadcrumb items={[{ label: t("aboutUs") }]} />

        {/* Intro */}
        <RevealSection className="max-w-3xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent">
            <span className="w-5 h-[1px] bg-brand-accent" />
            <span>{lang === "bn" ? "আমাদের গল্প ও লক্ষ্য" : "OUR STORY & HERITAGE"}</span>
            <span className="w-5 h-[1px] bg-brand-accent" />
          </span>

          <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10] tracking-tight leading-[1.1]">
            {lang === "bn"
              ? "সবার জন্য সেরা কেনাকাটার ঠিকানা — বিক্রি বাজার"
              : "Modern Retail Experience, Built for Bangladesh"}
          </h1>

          <p className="text-[13px] sm:text-base text-[#6E6D68] leading-relaxed">
            {lang === "bn"
              ? "বিক্রি বাজার (Bikri Bazar) হলো বাংলাদেশের সাধারণ মানুষের বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম। যেখানে গ্যাজেট, ফ্যাশন, অর্গানিক গ্রোসারি এবং দৈনন্দিন জীবনের দরকারি সব পণ্য পাওয়া যায় সেরা মূল্যে ও শতভাগ ক্যাশ অন ডেলিভারি সুবিধায়।"
              : "Bikri Bazar is Bangladesh's curated multi-category marketplace—combining flagship gadgets, artisanal Dhaka fashion, pure organic harvests, and contemporary homeware with nationwide Cash on Delivery."}
          </p>
        </RevealSection>

        {/* Visual Story Bento */}
        <RevealSection delay={0.1} className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center pb-8">
          <div className="rounded-3xl overflow-hidden aspect-[4/3] shadow-luxury bg-[#F3F1EC]">
            <img
              src="https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=1000&q=80"
              alt="Bikri Bazar Team and Fast Delivery"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-6">
            <h3 className="font-serif-luxury text-2xl sm:text-4xl font-semibold text-[#0C0D10] leading-tight">
              {lang === "bn"
                ? "সহজ, নির্ভেজাল ও দ্রুততম অনলাইন শপিং অভিজ্ঞতা"
                : "Transparent, Effortless & Reliable E-Commerce"}
            </h3>
            <p className="text-[13px] sm:text-sm text-[#6E6D68] leading-relaxed">
              {lang === "bn"
                ? "অনলাইনে কেনাকাটায় প্রতারণা ও অস্বস্তি দূর করতে আমরা নিয়ে এসেছি সরাসরি ক্যাশ অন ডেলিভারি এবং পার্সেল খুলে যাচাই করে মূল্য পরিশোধের সুবিধা। ঢাকা সিটি থেকে শুরু করে প্রত্যন্ত অঞ্চলের প্রতিটি প্রান্তে আমাদের পণ্য পৌঁছে দেওয়া হয় যত্নসহকারে।"
                : "We eliminate online shopping hesitation with open-box parcel verification before payment. From Dhaka to every district across Bangladesh, every order is dispatched with care."}
            </p>

            <div className="space-y-3 pt-1 text-[13px] font-semibold text-[#0C0D10]">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#153E2F] shrink-0" />
                <span>{lang === "bn" ? "সরাসরি অথেনটিক সোর্স ও নিজস্ব কোয়ালিটি কন্ট্রোল টিম" : "Direct sourcing from verified makers with strict quality audits"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#153E2F] shrink-0" />
                <span>{lang === "bn" ? "যেকোনো পণ্য যাচাই করে মূল্য পরিশোধের শতভাগ নিশ্চয়তা" : "100% Cash on Delivery across all 64 districts"}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#153E2F] shrink-0" />
                <span>{lang === "bn" ? "৭ দিনের দ্রুততম ও সহজ রিপ্লেসমেন্ট পলিসি" : "7-day effortless return and replacement guarantee"}</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white text-[13px] font-semibold transition-all group"
              >
                <span>{t("exploreAll")}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </RevealSection>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}
