"use client";

import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { Sparkles, MapPin, Users, Heart, ArrowRight, ShieldCheck, ShoppingBag, Truck, CheckCircle2 } from "lucide-react";

export default function AboutBikriBazarPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex-1 w-full">
        {/* Intro */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-[13px] font-black uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>আমাদের গল্প ও লক্ষ্য</span>
          </div>
          <h1 className="font-editorial text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-4">
            সবার জন্য সেরা কেনাকাটার ঠিকানা — বিক্রি বাজার
          </h1>
          <p className="text-[13px] sm:text-base text-gray-600 leading-relaxed font-medium">
            বিক্রি বাজার (Bikri Bazar) হলো বাংলাদেশের সাধারণ মানুষের বিশ্বস্ত অনলাইন শপিং প্ল্যাটফর্ম। যেখানে গ্যাজেট, ফ্যাশন, অর্গানিক গ্রোসারি এবং দৈনন্দিন জীবনের দরকারি সব পণ্য পাওয়া যায় সেরা মূল্যে ও শতভাগ ক্যাশ অন ডেলিভারি সুবিধায়।
          </p>
        </div>

        {/* Visual Story Bento */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center mb-16">
          <div className="rounded-3xl overflow-hidden aspect-[4/3] shadow-xl border border-gray-200">
            <img
              src="https://images.unsplash.com/photo-1555421689-491a97ff2040?auto=format&fit=crop&w=1000&q=80"
              alt="Bikri Bazar Team and Fast Delivery"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-5">
            <h3 className="font-editorial text-2xl sm:text-3xl font-black text-slate-900">
              সহজ, নির্ভেজাল ও দ্রুততম অনলাইন শপিং অভিজ্ঞতা
            </h3>
            <p className="text-[13px] sm:text-sm text-gray-600 leading-relaxed">
              অনলাইনে কেনাকাটায় প্রতারণা ও অস্বস্তি দূর করতে আমরা নিয়ে এসেছি সরাসরি ক্যাশ অন ডেলিভারি এবং পার্সেল খুলে যাচাই করে মূল্য পরিশোধের সুবিধা। ঢাকা সিটি থেকে শুরু করে প্রত্যন্ত অঞ্চলের প্রতিটি প্রান্তে আমাদের পণ্য পৌঁছে দেওয়া হয় যত্নসহকারে।
            </p>

            <div className="space-y-3 pt-2 text-[13px] font-bold text-slate-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>সরাসরি অথেনটিক সোর্স ও নিজস্ব কোয়ালিটি কন্ট্রোল টিম</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>যেকোনো পণ্য যাচাই করে মূল্য পরিশোধের শতভাগ নিশ্চয়তা</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>৭ দিনের দ্রুততম ও সহজ রিপ্লেসমেন্ট পলিসি</span>
              </div>
            </div>

            <div className="pt-2">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-bold shadow-md transition-all"
              >
                <span>পণ্য কালেকশন দেখুন</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
