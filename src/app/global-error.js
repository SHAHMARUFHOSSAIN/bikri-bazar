"use client";

import { useEffect } from "react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("Global root error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="bg-[#FAF9F6] text-[#0C0D10] min-h-screen flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#E6E2D8] p-8 text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-bold">সার্ভারে সাময়িক সমস্যা হয়েছে</h2>
          <p className="text-xs text-[#6E6D68] leading-relaxed">
            অনুগ্রহ করে পেজটি রিফ্রেশ করুন। সমস্যা থাকলে কিছুক্ষণ পর আবার চেষ্টা করুন।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => reset?.()}
              className="px-5 py-2.5 rounded-full bg-[#0C0D10] text-white text-xs font-semibold hover:opacity-90"
            >
              রিফ্রেশ করুন
            </button>
            <a
              href="/"
              className="px-5 py-2.5 rounded-full border border-[#E6E2D8] text-[#0C0D10] text-xs font-semibold"
            >
              হোমপেজ
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
