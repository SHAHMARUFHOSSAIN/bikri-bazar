"use client";

import { motion } from "framer-motion";
import { Sparkles, Flame, ShieldCheck, Truck, RotateCcw, Tag } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function MarqueeBanner() {
  const { lang } = useLanguage();

  const tickerItems = [
    {
      text: lang === "bn" ? "ক্যাশ অন ডেলিভারি সারা বাংলাদেশে" : "Complimentary Delivery on Orders ৳1,500+",
      icon: Truck
    },
    {
      text: lang === "bn" ? "স্মার্ট গ্যাজেট ও লাইফস্টাইল কালেকশন" : "Flagship Gadgets & Lifestyle Editions",
      icon: Flame
    },
    {
      text: lang === "bn" ? "১০০% প্রিমিয়াম সুতি পাঞ্জাবি ও শাড়ি" : "Authentic Dhaka Handloom & Silk",
      icon: Sparkles
    },
    {
      text: lang === "bn" ? "সুন্দরবনের খাঁটি মধু ও ঘানি ভাঙা তেল" : "Wild Sundarban Organic Harvest",
      icon: ShieldCheck
    },
    {
      text: lang === "bn" ? "৭ দিনের সহজ রিপ্লেসমেন্ট পলিসি" : "7-Day Hassle-Free Returns",
      icon: RotateCcw
    },
    {
      text: lang === "bn" ? "কুপন BIKRI10 ব্যবহারে ১০% বিশেষ ছাড়" : "10% Privilege with Code BIKRI10",
      icon: Tag
    }
  ];

  return (
    <div className="relative w-full max-w-full bg-brand-primary text-stone-200 py-3.5 overflow-hidden border-y border-white/10 select-none transition-colors duration-300">
      <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-brand-primary to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-brand-primary to-transparent z-10 pointer-events-none" />

      <motion.div
        className="flex w-max items-center"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          ease: "linear",
          duration: 32,
        }}
      >
        {[...tickerItems, ...tickerItems].map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="flex items-center gap-3 mx-7 text-xs font-medium tracking-wide"
            >
              <Icon className="w-3.5 h-3.5 text-brand-accentBright" />
              <span className="text-stone-100">{item.text}</span>
              <span className="w-1 h-1 rounded-full bg-brand-accentBright/70 ml-4" />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
