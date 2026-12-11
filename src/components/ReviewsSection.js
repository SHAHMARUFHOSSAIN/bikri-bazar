"use client";

import { Star, CheckCircle2 } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { LuxurySectionHeader, StaggerContainer, StaggerItem } from "./MotionPrimitives";

export default function ReviewsSection() {
  const { lang } = useLanguage();

  const reviewsData = [
    {
      quote: lang === "bn"
        ? "বিক্রি বাজার থেকে স্মার্টওয়াচ আর ইয়ারবাডস অর্ডার করেছিলাম। মাত্র ২ দিনে ডেলিভারি পেয়েছি। সাউন্ড কোয়ালিটি এবং বিল্ড কোয়ালিটি অসাধারণ!"
        : "Ordered a smartwatch and earbuds from Bikri Bazar. Received within 2 days—sound and build craftsmanship exceeded every expectation.",
      author: lang === "bn" ? "তানভীর হাসান" : "Tanvir Hasan",
      role: lang === "bn" ? "সফটওয়্যার ইঞ্জিনিয়ার" : "Software Engineer",
      location: lang === "bn" ? "মিরপুর, ঢাকা" : "Mirpur, Dhaka",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      rating: 5
    },
    {
      quote: lang === "bn"
        ? "একই জায়গা থেকে ঘরের জন্য ব্লেন্ডার আর সুন্দরবনের মধু অর্ডার করেছিলাম। দুটোই নিখুঁত ও আসল পণ্য এসেছে। ক্যাশ অন ডেলিভারি সিস্টেম দারুণ।"
        : "Ordered both a heavy-duty kitchen blender and wild Sundarban honey. Both arrived sealed, authentic, and thoughtfully packaged.",
      author: lang === "bn" ? "ফারহানা শারমিন" : "Farhana Sharmin",
      role: lang === "bn" ? "গৃহিণী ও কনটেন্ট ক্রিয়েটর" : "Homemaker & Creator",
      location: lang === "bn" ? "পাঁচলাইশ, চট্টগ্রাম" : "Panchlaish, Chattogram",
      avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=80",
      rating: 5
    },
    {
      quote: lang === "bn"
        ? "পাঞ্জাবিটার কাপড় যেমন আরামদায়ক, এমব্রয়ডারির ফিনিশিংও প্রিমিয়াম। সাইজ এক্সচেঞ্জ করার দরকার হয়েছিল, তাদের কাস্টমার সার্ভিস খুব ফ্রেন্ডলি।"
        : "The handloom Panjabi fabric feels effortless and the embroidery finish looks bespoke. Size exchange was handled seamlessly.",
      author: lang === "bn" ? "মাহমুদুল করিম" : "Mahmudul Karim",
      role: lang === "bn" ? "ব্যাংক কর্মকর্তা" : "Senior Banker",
      location: lang === "bn" ? "জিন্দা বাজার, সিলেট" : "Zinda Bazar, Sylhet",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
      rating: 5
    }
  ];

  return (
    <section id="reviews" className="w-full overflow-x-clip py-12 sm:py-20 bg-white border-y border-[#E6E2D8]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-8 sm:space-y-12 min-w-0">
        <LuxurySectionHeader
          align="center"
          eyebrow={lang === "bn" ? "ভেরিফায়েড কাস্টমার রিভিউ" : "VERIFIED CLIENT VOICES"}
          title={lang === "bn" ? "গ্রাহকদের সন্তুষ্টি ও ভালোবাসা" : "Trusted Across 64 Districts"}
          subtitle={
            lang === "bn"
              ? "সারাদেশের হাজারো পরিবারের বিশ্বস্ত কেনাকাটার সঙ্গী বিক্রি বাজার (Bikri Bazar)"
              : "Real impressions from discerning shoppers across Bangladesh"
          }
        />

        <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviewsData.map((rev, idx) => (
            <StaggerItem key={idx}>
              <div className="bg-[#FAF9F6] rounded-3xl p-7 border border-[#E6E2D8] hover:border-brand-primary/35 hover:shadow-luxury flex flex-col justify-between transition-all h-full">
                <div>
                  <div className="flex items-center gap-1 text-brand-accent mb-4">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-brand-accent text-brand-accent" />
                    ))}
                    <span className="text-[11px] font-bold text-[#0C0D10] ml-1.5">5.0</span>
                  </div>

                  <p className="font-serif-luxury text-lg sm:text-xl text-[#0C0D10] leading-relaxed mb-7">
                    &ldquo;{rev.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-5 border-t border-[#E6E2D8]">
                  <img
                    src={rev.avatar}
                    alt={rev.author}
                    className="w-11 h-11 rounded-full object-cover border border-[#E6E2D8]"
                    loading="lazy"
                  />
                  <div>
                    <h4 className="font-semibold text-xs sm:text-sm text-[#0C0D10] flex items-center gap-1.5">
                      <span>{rev.author}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#153E2F]" />
                    </h4>
                    <p className="text-[11px] text-[#6E6D68]">{rev.role} • {rev.location}</p>
                  </div>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}
