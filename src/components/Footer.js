"use client";

import { useState } from "react";
import Link from "next/link";
import { Phone, Mail, Clock, MapPin, ArrowRight, Heart } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { getWhatsAppUrl } from "../lib/utils";
import { FooterPaymentStrip } from "./PaymentBadges";
import WhatsAppIcon from "./WhatsAppIcon";
import BrandLogo from "./BrandLogo";

export default function Footer() {
  const { lang, t } = useLanguage();
  const { siteSettings, categoryMetaList } = useCMS();
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const brandTitle =
    lang === "bn"
      ? siteSettings.siteNameBn || "বিক্রি বাজার"
      : siteSettings.siteName || "BIKRI BAZAR";

  const hotlineDisplay = siteSettings.hotline || "09612-000777";
  const emailDisplay = siteSettings.email || "support@bikribazar.com";
  const waNumber = siteSettings.whatsappNumber || siteSettings.hotline || "01712000777";
  const waHref = getWhatsAppUrl(waNumber);
  const addressDisplay =
    lang === "bn"
      ? siteSettings.address || "ধানমন্ডি ২৭, ঢাকা - ১২০৯, বাংলাদেশ"
      : siteSettings.addressEn || "House 42, Road 27, Dhanmondi, Dhaka - 1209, Bangladesh";

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribed(true);
    setNewsletterEmail("");
  };

  return (
    <footer className="w-full overflow-x-clip bg-[#f2f2f2] text-[#222222] border-t border-[#e7e8eb]">
      {/* Main 4-Column Light Editorial Footer (Matching Miona nov-footer) */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Col 1: Brand & Contact Us (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <BrandLogo
                lang={lang}
                siteName={siteSettings.siteName}
                siteNameBn={siteSettings.siteNameBn}
                tagline={siteSettings.tagline}
                logoUrl={siteSettings.logoUrl}
                variant="footer"
              />
            </Link>
            <h4 className="text-[13px] font-extrabold uppercase tracking-wider text-black pt-1">
              {lang === "bn" ? "যোগাযোগ করুন" : "Contact Us"}
            </h4>

            <p className="text-[13px] text-[#3f4045] leading-relaxed max-w-sm">
              {t("footerDesc")}
            </p>

            <div className="space-y-2.5 pt-1 text-[13px] text-[#222222]">
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-black shrink-0" />
                <a href={`tel:${hotlineDisplay}`} className="font-bold hover:text-[#fb5300] transition-colors">
                  HOTLINE : {hotlineDisplay}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#fb5300] transition-colors font-medium"
                >
                  {lang === "bn" ? `WhatsApp অর্ডার ও চ্যাট: ${waNumber}` : `WhatsApp Order & Chat: ${waNumber}`}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-black shrink-0" />
                <a href={`mailto:${emailDisplay}`} className="hover:text-[#fb5300] transition-colors">
                  {emailDisplay}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-black shrink-0" />
                <span>{lang === "bn" ? "প্রতিদিন সকাল ৯টা - রাত ১০টা" : "Daily 9:00 AM to 10:00 PM"}</span>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-black shrink-0 mt-0.5" />
                <span>{addressDisplay}</span>
              </div>
            </div>
          </div>

          {/* Col 2: HELP (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[14px] font-extrabold uppercase tracking-wider text-black">
              {lang === "bn" ? "সহায়তা" : "HELP"}
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#222222]">
              <li><Link href="/track-order" className="hover:text-[#fb5300] transition-colors">{t("trackOrder")}</Link></li>
              <li><Link href="/checkout" className="hover:text-[#fb5300] transition-colors">{lang === "bn" ? "চেকআউট" : "Checkout"}</Link></li>
              <li><Link href="/account" className="hover:text-[#fb5300] transition-colors">{lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}</Link></li>
              <li><Link href="/returns" className="hover:text-[#fb5300] transition-colors">{t("returns")}</Link></li>
              <li><Link href="/contact" className="hover:text-[#fb5300] transition-colors">{t("contactUs")}</Link></li>
              <li><Link href="/pages/privacy-policy" className="hover:text-[#fb5300] transition-colors">{lang === "bn" ? "প্রাইভেসি পলিসি" : "Privacy Policy"}</Link></li>
            </ul>
          </div>

          {/* Col 3: COLLECTIONS & COMPANY (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="text-[14px] font-extrabold uppercase tracking-wider text-black">
              {lang === "bn" ? "কালেকশন ও শপ" : "COMPANY"}
            </h4>
            <ul className="space-y-2.5 text-[13px] text-[#222222]">
              <li><Link href="/products" className="hover:text-[#fb5300] transition-colors">{t("allProducts")}</Link></li>
              <li><Link href="/about" className="hover:text-[#fb5300] transition-colors">{t("aboutUs")}</Link></li>
              <li><Link href="/blog" className="hover:text-[#fb5300] transition-colors">{lang === "bn" ? "জার্নাল ও ব্লগ" : "Our Blog"}</Link></li>
              {(categoryMetaList || []).slice(0, 4).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/products?cat=${encodeURIComponent(cat.id)}`}
                    className="hover:text-[#fb5300] transition-colors"
                  >
                    {lang === "bn" ? cat.nameBn || cat.id : cat.id}
                  </Link>
                </li>
              ))}
              <li><Link href="/pages/terms-conditions" className="hover:text-[#fb5300] transition-colors">{lang === "bn" ? "শর্তাবলী" : "Terms & Conditions"}</Link></li>
            </ul>
          </div>

          {/* Col 4: NEWSLETTER + SOCIAL + PAYMENTS (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-[14px] font-extrabold uppercase tracking-wider text-black">
              {lang === "bn" ? "নিউজলেটার" : "NEWSLETTER"}
            </h4>
            <p className="text-[13px] text-[#3f4045] leading-relaxed">
              {lang === "bn"
                ? "প্রথম অর্ডারে ১০% ছাড় ও নতুন পণ্যের অফার সবার আগে জানতে ইমেইল সাবস্ক্রাইব করুন।"
                : "Get 10% off your first order! Be the first to know about new arrivals and exclusive offers."}
            </p>

            <form onSubmit={handleSubscribe} className="flex items-stretch">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder={lang === "bn" ? "আপনার ইমেইল এড্রেস..." : "Your Email Address"}
                className="flex-1 bg-white border border-[#222222] px-4 py-3 text-xs sm:text-sm text-[#222] rounded-none outline-none focus:border-[#fb5300]"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="bg-black hover:bg-[#fb5300] text-white px-5 flex items-center justify-center rounded-none transition-colors"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {subscribed && (
              <p className="text-xs font-bold text-[#fb5300]">
                {lang === "bn" ? "ধন্যবাদ! আপনার সাবস্ক্রিপশন সম্পন্ন হয়েছে।" : "Subscribed! Welcome to Bikri Bazar."}
              </p>
            )}

            <div className="pt-2 space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-black">
                {t("safePayment")}
              </p>
              <FooterPaymentStrip lang={lang} />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom White Copyright Strip (Matching Miona footer_copyright) */}
      <div className="w-full bg-white text-black border-t border-[#e7e8eb]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] sm:text-[13px]">
          <p className="font-medium">
            © {new Date().getFullYear()} {brandTitle}. {t("copyright")}
          </p>
          <p className="flex items-center gap-1.5 text-[#3f4045]">
            <span>{t("taglineBottom")}</span>
            <Heart className="w-3.5 h-3.5 text-[#fb5300] fill-[#fb5300]" />
            <span className="font-semibold text-black">Bangladesh</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
