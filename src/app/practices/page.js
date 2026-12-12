"use client";

import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { ShieldCheck, Truck, RotateCcw, Headphones, CheckCircle2, ArrowRight } from "lucide-react";
import { trustPillars } from "../../lib/data";

export default function BuyerProtectionPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex-1 w-full">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-1.5 px-4 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[13px] font-black uppercase tracking-wider mb-3">
            <ShieldCheck className="w-4 h-4" />
            <span>গ্রাহক সুরক্ষা ও কোয়ালিটি স্ট্যান্ডার্ড</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            ১০০% নিরাপদ কেনাকাটার নিশ্চয়তা
          </h1>
          <p className="text-[13px] sm:text-base text-gray-600 leading-relaxed font-medium">
            বিক্রি বাজারে আপনার প্রতিটি কেনাকাটা সম্পূর্ণ সুরক্ষিত। ক্যাশ অন ডেলিভারি, ৭ দিনের রিটার্ন এবং সার্বক্ষণিক কাস্টমার কেয়ার দিয়ে আপনার অনলাইন শপিংকে আমরা করেছি নির্ভরযোগ্য।
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl font-black text-slate-900">
              ক্যাশ অন ডেলিভারি সারা বাংলাদেশে
            </h3>
            <p className="text-[13px] sm:text-sm text-gray-600 leading-relaxed">
              ডেলিভারি ম্যান আপনার দরজায় পৌঁছানোর পর পার্সেল দেখে সন্তুষ্ট হয়ে মূল্য পরিশোধ করতে পারবেন। অগ্রিম কোনো টাকা পরিশোধের বাধ্যবাধকতা নেই।
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl font-black text-slate-900">
              ৭ দিনের সহজ রিটার্ন ও এক্সচেঞ্জ
            </h3>
            <p className="text-[13px] sm:text-sm text-gray-600 leading-relaxed">
              সাইজে অমিল হলে বা পণ্যে কোনো সমস্যা থাকলে পণ্য পাওয়ার ৭ দিনের মধ্যে আমাদের জানালে আমরা বিনামূল্যে রিপ্লেসমেন্ট নিশ্চিত করব।
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl font-black text-slate-900">
              ১০০% জেনুইন অরিজিনাল পণ্য
            </h3>
            <p className="text-[13px] sm:text-sm text-gray-600 leading-relaxed">
              আমরা মানসম্পন্ন প্রস্তুতকারক ও ভেন্ডরদের থেকে সরাসরি পণ্য সংগ্রহ করি। প্রতিটি আইটেম শিপমেন্টের পূর্বে আমাদের কোয়ালিটি চেকিং টিম ম্যানুয়ালি যাচাই করে।
            </p>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Headphones className="w-6 h-6" />
            </div>
            <h3 className="font-editorial text-xl font-black text-slate-900">
              সার্বক্ষণিক গ্রাহক সেবা
            </h3>
            <p className="text-[13px] sm:text-sm text-gray-600 leading-relaxed">
              অর্ডার ট্র্যাকিং, ডেলিভারি আপডেট বা যেকোনো জিজ্ঞাসা সমাধানে আমাদের হটলাইন (09612-000777) এবং হোয়াটসঅ্যাপ সাপোর্ট সক্রিয় রয়েছে।
            </p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-black text-[13px] sm:text-sm shadow-lg shadow-blue-600/30 transition-all"
          >
            <span>নিশ্চিন্তে শপিং শুরু করুন</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
