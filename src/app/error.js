"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function AppError({ error, reset }) {
  useEffect(() => {
    console.error("Application route error:", error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl border border-[#E6E2D8] p-8 text-center space-y-4 shadow-sm">
        <span className="inline-block px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-[10px] font-bold uppercase tracking-widest">
          Temporary Issue
        </span>
        <h2 className="text-xl font-bold">কিছু একটা সমস্যা হয়েছে</h2>
        <p className="text-xs text-[#6E6D68] leading-relaxed">
          পেজটি লোড করতে সাময়িক অসুবিধা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোমপেজে ফিরে যান।
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset?.()}
            className="px-5 py-2.5 rounded-full bg-[#0C0D10] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
          >
            আবার চেষ্টা করুন
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 rounded-full border border-[#E6E2D8] text-[#0C0D10] text-xs font-semibold hover:bg-[#FAF9F6] transition-colors"
          >
            হোমপেজ
          </Link>
        </div>
      </div>
    </div>
  );
}
