"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "../context/LanguageContext";
import { Mail, CheckCircle2, Copy, ArrowRight, ShieldCheck } from "lucide-react";
import { RevealSection } from "./MotionPrimitives";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [copied, setCopied] = useState(false);
  const { lang } = useLanguage();

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    try {
      await fetch("/api/marketing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "subscribe", email }),
      });
    } catch {}
    setIsSubscribed(true);
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText("BIKRI10");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="w-full overflow-x-clip py-12 sm:py-20 bg-brand-primary text-white relative transition-colors duration-300">
      {/* Subtle Brand Accent Glow */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[520px] h-[260px] rounded-full bg-brand-accentBright/15 blur-3xl pointer-events-none" />

      <RevealSection className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-accentBright">
          <span className="w-5 h-[1px] bg-brand-accentBright" />
          <span>{lang === "bn" ? "এক্সক্লুসিভ ক্লাব" : "PRIVATE CLIENT DISPATCH"}</span>
          <span className="w-5 h-[1px] bg-brand-accentBright" />
        </span>

        <h2 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-white tracking-tight leading-[1.1]">
          {lang === "bn"
            ? "নতুন কালেকশন ও বিশেষ অফারের আপডেট পান সবার আগে"
            : "Unlock Private Access to Seasonal Releases"}
        </h2>

        <p className="text-xs sm:text-sm text-stone-300 max-w-lg mx-auto font-normal leading-relaxed">
          {lang === "bn"
            ? "আমাদের ফ্রি নিউজলেটারে যোগ দিন এবং আপনার পরবর্তী অর্ডারে পেয়ে যান ফ্ল্যাট ১০% ডিসকাউন্ট ভাউচার।"
            : "Subscribe to receive curated product drops, seasonal lookbooks, and an instant 10% welcome privilege."}
        </p>

        {!isSubscribed ? (
          <form
            onSubmit={handleSubscribe}
            className="flex flex-col sm:flex-row items-center justify-center gap-2.5 max-w-md mx-auto pt-2"
          >
            <div className="relative w-full">
              <input
                type="email"
                required
                placeholder={lang === "bn" ? "আপনার ইমেইল লিখুন..." : "Enter your email address..."}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-5 pr-11 py-3.5 rounded-full bg-white/10 border border-white/20 text-white placeholder-stone-400 text-xs sm:text-sm focus:outline-none focus:border-brand-accentBright focus:bg-white/15 transition-colors"
              />
              <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit"
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-white hover:bg-[#FAF9F6] text-brand-primary font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 transition-all shadow-md"
            >
              <span>{lang === "bn" ? "সাবস্ক্রাইব" : "Join"}</span>
              <ArrowRight className="w-4 h-4 text-brand-accent" />
            </motion.button>
          </form>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-5 rounded-2xl bg-white/10 border border-brand-accentBright/40 text-white max-w-md mx-auto space-y-2.5"
          >
            <div className="flex items-center justify-center gap-2 font-semibold text-sm">
              <CheckCircle2 className="w-5 h-5 text-brand-accentBright" />
              <span>{lang === "bn" ? "ধন্যবাদ! আপনি সফলভাবে যুক্ত হয়েছেন।" : "Welcome to Bikri Bazar Privé"}</span>
            </div>
            <p className="text-xs text-stone-300">
              {lang === "bn" ? "আপনার ১০% ছাড়ের স্পেশাল কুপন কোড:" : "Your 10% welcome privilege code:"}
            </p>
            <div className="flex items-center justify-center gap-2 pt-1">
              <span className="font-mono text-base font-bold text-brand-accentBright bg-black/40 px-3.5 py-1.5 rounded-full border border-brand-accentBright/40">
                BIKRI10
              </span>
              <button
                onClick={handleCopyCode}
                className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs flex items-center gap-1.5 font-semibold transition-colors"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copied ? (lang === "bn" ? "কপি হয়েছে!" : "Copied!") : (lang === "bn" ? "কপি" : "Copy")}</span>
              </button>
            </div>
          </motion.div>
        )}

        <div className="flex items-center justify-center gap-5 text-[11px] text-stone-300 pt-2">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-brand-accentBright" />
            <span>{lang === "bn" ? "জিরো স্প্যাম নিশ্চয়তা" : "Zero Spam Promise"}</span>
          </span>
          <span>•</span>
          <span>{lang === "bn" ? "যেকোনো সময় আনসাবস্ক্রাইবযোগ্য" : "Unsubscribe Anytime"}</span>
        </div>
      </RevealSection>
    </section>
  );
}
