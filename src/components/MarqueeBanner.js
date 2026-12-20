"use client";

import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";

export default function MarqueeBanner() {
  const { lang } = useLanguage();
  const { siteSettings } = useCMS();
  const threshold = Number(siteSettings?.freeDeliveryThreshold ?? 1500);

  const items =
    lang === "bn"
      ? [
          `৳${threshold}+ অর্ডারে সারাদেশে ফ্রি ডেলিভারি`,
          "১০০% অরিজিনাল কোয়ালিটি গ্যারান্টি",
          "পণ্য হাতে পেয়ে ক্যাশ অন ডেলিভারি সুবিধা",
          "ঢাকায় ২৪ ঘণ্টায় এক্সপ্রেস হোম ডেলিভারি",
          "৭ দিনের সহজ রিটার্ন ও এক্সচেঞ্জ",
        ]
      : [
          `FREE SHIPPING ON ORDERS OVER ৳${threshold}`,
          "100% VERIFIED ORIGINAL QUALITY",
          "CASH ON DELIVERY NATIONWIDE",
          "24H EXPRESS DISPATCH IN DHAKA",
          "7-DAY HASSLE-FREE RETURNS",
        ];

  return (
    <div className="w-full overflow-hidden bg-black text-white py-2.5 border-y border-black select-none">
      <div className="animate-marquee-slow flex items-center gap-10 whitespace-nowrap text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em]">
        {[...items, ...items, ...items].map((text, idx) => (
          <div key={idx} className="inline-flex items-center gap-10">
            <span>{text}</span>
            <span className="w-1.5 h-1.5 bg-[#fb5300] inline-block shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
