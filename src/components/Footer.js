"use client";

import Link from "next/link";
import { Phone, Mail, MapPin, ShieldCheck, Truck, RotateCcw, Headphones, Heart } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { getWhatsAppUrl } from "../lib/utils";
import { FooterPaymentStrip } from "./PaymentBadges";
import WhatsAppIcon from "./WhatsAppIcon";

export default function Footer() {
  const { lang, t } = useLanguage();
  const { siteSettings, categoryMetaList } = useCMS();

  const brandTitle = lang === "bn"
    ? (siteSettings.siteNameBn || "বিক্রি বাজার")
    : (siteSettings.siteName || "BIKRI BAZAR");

  const accentColor = siteSettings.brandAccentColor && siteSettings.brandAccentColor !== "#B58D3D"
    ? siteSettings.brandAccentColor
    : "#D4AF37";

  const hotlineDisplay = siteSettings.hotline || "09612-000777";
  const emailDisplay = siteSettings.email || "support@bikribazar.com";
  const waNumber = siteSettings.whatsappNumber || siteSettings.hotline || "01712000777";
  const waHref = getWhatsAppUrl(waNumber);
  const addressDisplay = lang === "bn"
    ? (siteSettings.address || "ধানমন্ডি ২৭, ঢাকা - ১২০৯, বাংলাদেশ")
    : (siteSettings.addressEn || "House 42, Road 27, Dhanmondi, Dhaka - 1209, Bangladesh");

  return (
    <footer className="w-full overflow-x-clip bg-brand-primary text-stone-200 pt-12 sm:pt-16 pb-10 sm:pb-12 border-t border-white/10 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-w-0">
        {/* Top Feature Pillars */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pb-14 border-b border-white/10 text-[13px]">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/15 text-brand-accentBright flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-white block">{t("deliveryNationwide")}</span>
              <span className="text-xs text-stone-300">{t("nationwideSub")}</span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/15 text-brand-accentBright flex items-center justify-center shrink-0">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-white block">{t("sevenDayReturn")}</span>
              <span className="text-xs text-stone-300">{t("returnSub")}</span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/15 text-brand-accentBright flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-white block">{t("authentic100")}</span>
              <span className="text-xs text-stone-300">{t("authenticSub")}</span>
            </div>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/15 text-brand-accentBright flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" />
            </div>
            <div>
              <span className="font-semibold text-white block">{t("support247")}</span>
              <span className="text-xs text-stone-300">{t("supportHotline")}</span>
            </div>
          </div>
        </div>

        {/* Main Columns */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 py-14 border-b border-white/10">
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-5">
            <Link href="/" className="inline-flex items-center gap-3 group">
              {siteSettings.logoUrl ? (
                <div className="h-10 px-2 rounded-xl bg-white flex items-center justify-center overflow-hidden">
                  <img
                    src={siteSettings.logoUrl}
                    alt={brandTitle}
                    className="h-8 w-auto object-contain"
                  />
                </div>
              ) : (
                <div
                  style={{ borderColor: `${accentColor}55` }}
                  className="w-10 h-10 rounded-2xl bg-white/5 border flex items-center justify-center"
                >
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-6 h-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13"
                      stroke={accentColor}
                      strokeWidth="1.9"
                      strokeLinecap="round"
                    />
                    <path
                      d="M7.5 13.5C7.5 12.6716 8.17157 12 9 12H27C27.8284 12 28.5 12.6716 28.5 13.5L29.6 27.5C29.74 29.27 28.34 30.8 26.56 30.8H9.44C7.66 30.8 6.26 29.27 6.4 27.5L7.5 13.5Z"
                      stroke="#FAF9F6"
                      strokeWidth="1.8"
                    />
                    <path
                      d="M15 18.2H18.8C20.1 18.2 21 19 21 20.1C21 21.1 20.3 21.8 19.2 22C20.5 22.2 21.4 23 21.4 24.2C21.4 25.5 20.3 26.4 18.8 26.4H15V18.2Z"
                      stroke={accentColor}
                      strokeWidth="1.65"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              )}

              <span className="font-editorial text-2xl font-extrabold tracking-tight text-white">
                {(() => {
                  const words = brandTitle.trim().split(/\s+/);
                  if (words.length >= 2) {
                    const lastWord = words.pop();
                    const firstPart = words.join(" ");
                    return (
                      <>
                        {firstPart}{" "}
                        <span className="text-brand-accentBright">{lastWord}</span>
                      </>
                    );
                  }
                  return brandTitle;
                })()}
              </span>
            </Link>

            <p className="text-sm text-stone-300 leading-relaxed max-w-sm">
              {t("footerDesc")}
            </p>

            <div className="space-y-2.5 text-[13px] text-stone-200">
              <div className="flex items-center gap-2.5">
                <Phone className="w-3.5 h-3.5 text-brand-accentBright shrink-0" />
                <a href={`tel:${hotlineDisplay}`} className="hover:text-white transition-colors">
                  {lang === "bn" ? `হটলাইন: ${hotlineDisplay} (সকাল ৯টা - রাত ১০টা)` : `Hotline: ${hotlineDisplay} (9 AM - 10 PM)`}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366] shrink-0" />
                <a href={waHref} target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  {lang === "bn" ? `WhatsApp অর্ডার ও চ্যাট: ${waNumber}` : `WhatsApp Order & Chat: ${waNumber}`}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-3.5 h-3.5 text-brand-accentBright shrink-0" />
                <a href={`mailto:${emailDisplay}`} className="hover:text-white transition-colors">{emailDisplay}</a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-3.5 h-3.5 text-brand-accentBright shrink-0" />
                <span>{addressDisplay}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="font-bold text-[11px] uppercase tracking-[0.2em] text-brand-accentBright">
              {t("quickLinks")}
            </h4>
            <ul className="space-y-2.5 text-[13px] text-stone-300">
              <li><Link href="/products" className="hover:text-white transition-colors">{t("allProducts")}</Link></li>
              <li><Link href="/track-order" className="hover:text-white transition-colors">{t("trackOrder")}</Link></li>
              <li><Link href="/account" className="hover:text-white transition-colors">{lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}</Link></li>
              <li><Link href="/checkout" className="hover:text-white transition-colors">{lang === "bn" ? "চেকআউট" : "Checkout"}</Link></li>
              <li><Link href="/about" className="hover:text-white transition-colors">{t("aboutUs")}</Link></li>
              <li><Link href="/blog" className="hover:text-white transition-colors">{lang === "bn" ? "জার্নাল ও ব্লগ" : "Blog & Guides"}</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">{t("contactUs")}</Link></li>
              <li><Link href="/returns" className="hover:text-white transition-colors">{t("returns")}</Link></li>
              <li><Link href="/pages/privacy-policy" className="hover:text-white transition-colors">{lang === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"}</Link></li>
              <li><Link href="/pages/terms-conditions" className="hover:text-white transition-colors">{lang === "bn" ? "শর্তাবলী" : "Terms & Conditions"}</Link></li>
              <li><Link href="/brand-kit" className="hover:text-white transition-colors">{lang === "bn" ? "ব্র্যান্ড লোগো ডাউনলোড" : "Brand Logo & Kit"}</Link></li>
            </ul>
          </div>

          {/* Categories */}
          <div className="space-y-4">
            <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-brand-accentBright">
              {t("categoryList")}
            </h4>
            <ul className="space-y-2.5 text-xs text-stone-300">
              {(categoryMetaList || []).slice(0, 8).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/products?cat=${encodeURIComponent(cat.id)}`}
                    className="hover:text-white transition-colors"
                  >
                    {lang === "bn" ? cat.nameBn || cat.id : cat.id}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Payment Badges & Policies */}
          <div className="space-y-4">
            <h4 className="font-bold text-[10px] uppercase tracking-[0.2em] text-brand-accentBright">
              {t("safePayment")}
            </h4>
            <FooterPaymentStrip lang={lang} />
            <p className="text-xs text-stone-400 pt-1 leading-relaxed">
              {lang === "bn" ? "পণ্য যাচাই করে সম্পূর্ণ নিশ্চিন্তে ক্যাশ অন ডেলিভারিতে অথবা ডিজিটাল পেমেন্টে পরিশোধ করুন।" : "Inspect products upon arrival with COD or pay seamlessly via bKash, Nagad, Rocket & Cards."}
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[13px] text-stone-400 gap-3">
          <p>{t("copyright")}</p>
          <p className="flex items-center gap-1.5">
            <span>{t("taglineBottom")}</span>
            <Heart className="w-3.5 h-3.5 text-brand-accentBright fill-brand-accentBright" />
            <span>Bangladesh</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
