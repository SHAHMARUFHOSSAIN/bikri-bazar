"use client";

import { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { RevealSection } from "../../components/MotionPrimitives";
import { Phone, Mail, MapPin, Send, CheckCircle2, Headphones } from "lucide-react";
import WhatsAppIcon from "../../components/WhatsAppIcon";
import { useLanguage } from "../../context/LanguageContext";
import { useCMS } from "../../context/CMSContext";
import { getWhatsAppUrl } from "../../lib/utils";

export default function ContactPage() {
  const { lang, t } = useLanguage();
  const { siteSettings } = useCMS();
  const [form, setForm] = useState({ name: "", phone: "", subject: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const hotlineDisplay = siteSettings?.hotline || "09612-000777";
  const waDisplay = siteSettings?.whatsappNumber || siteSettings?.hotline || "01712000777";
  const emailDisplay = siteSettings?.email || "support@bikribazar.com";
  const addressDisplay = lang === "bn"
    ? (siteSettings?.address || "বাড়ি ৪২, রোড ২৭, ধানমন্ডি, ঢাকা - ১২০৯")
    : (siteSettings?.addressEn || "House 42, Road 27, Dhanmondi, Dhaka - 1209");
  const waHref = getWhatsAppUrl(
    waDisplay,
    lang === "bn" ? "আসসালামু আলাইকুম, আমি অর্ডার/তথ্য সংক্রান্ত সহায়তা চাচ্ছি।" : "Hello, I need assistance with an order."
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone || !form.message) {
      alert(lang === "bn" ? "অনুগ্রহ করে আপনার নাম, ফোন নম্বর এবং বার্তা পূরণ করুন।" : "Please fill in your name, phone number, and message.");
      return;
    }
    try {
      await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, category: "GENERAL" }),
      });
    } catch {}
    setSubmitted(true);
    setForm({ name: "", phone: "", subject: "", message: "" });
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 flex-1 w-full space-y-10">
        <LuxuryBreadcrumb items={[{ label: t("contactUs") }]} />

        <RevealSection className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent">
            <Headphones className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "সার্বক্ষণিক গ্রাহক সেবা" : "24/7 CLIENT CONCIERGE"}</span>
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10] tracking-tight">
            {lang === "bn" ? "আমাদের সাথে যোগাযোগ করুন" : "Get in Touch"}
          </h1>
          <p className="text-[13px] sm:text-sm text-[#6E6D68]">
            {lang === "bn"
              ? "অর্ডার সংক্রান্ত যেকোনো প্রশ্ন, মতামত বা সহায়তায় আমরা সর্বদা প্রস্তুত"
              : "Questions about your order or tailored advice? Our concierge team is ready to assist."}
          </p>
        </RevealSection>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Details Cards */}
          <div className="space-y-4">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-[#153E2F] text-white p-6 rounded-3xl border border-[#153E2F] hover:opacity-95 transition-opacity flex items-start gap-4"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <WhatsAppIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm mb-1">{lang === "bn" ? "WhatsApp অর্ডার ও চ্যাট" : "WhatsApp Order & Chat"}</h3>
                <p className="text-[13px] font-bold text-brand-accentBright">{waDisplay}</p>
                <p className="text-xs text-stone-200 mt-0.5">{lang === "bn" ? "সরাসরি মেসেজ করতে ক্লিক করুন" : "Tap to chat directly on WhatsApp"}</p>
              </div>
            </a>

            <div className="bg-white p-6 rounded-3xl border border-[#E6E2D8] hover:border-brand-primary/35 transition-colors flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] text-[#0C0D10] flex items-center justify-center shrink-0">
                <Phone className="w-5 h-5 text-brand-accent" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#0C0D10] mb-1">{lang === "bn" ? "হটলাইন নম্বর" : "Hotline Support"}</h3>
                <a href={`tel:${hotlineDisplay}`} className="text-[13px] text-[#0C0D10] font-bold hover:underline">{hotlineDisplay}</a>
                <p className="text-xs text-[#6E6D68] mt-0.5">{lang === "bn" ? "সকাল ৯:০০ - রাত ১০:০০ (প্রতিদিন)" : "9:00 AM – 10:00 PM (Daily)"}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#E6E2D8] hover:border-brand-primary/35 transition-colors flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] text-[#0C0D10] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5 text-brand-accent" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#0C0D10] mb-1">{lang === "bn" ? "ইমেইল সাপোর্ট" : "Email Concierge"}</h3>
                <a href={`mailto:${emailDisplay}`} className="text-[13px] text-[#0C0D10] font-bold hover:underline">{emailDisplay}</a>
                <p className="text-xs text-[#6E6D68] mt-0.5">{lang === "bn" ? "২৪ ঘণ্টার মধ্যে দ্রুত উত্তর" : "Response within 24 hours"}</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-[#E6E2D8] hover:border-brand-primary/35 transition-colors flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] text-[#0C0D10] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-brand-accent" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-[#0C0D10] mb-1">{lang === "bn" ? "প্রধান কার্যালয়" : "Dhaka Flagship Office"}</h3>
                <p className="text-[13px] text-[#0C0D10] font-medium">
                  {addressDisplay}
                </p>
                <p className="text-xs text-[#6E6D68] mt-0.5">{lang === "bn" ? "বাংলাদেশ" : "Bangladesh"}</p>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-10 rounded-3xl border border-[#E6E2D8]">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#153E2F]/10 text-[#153E2F] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="font-serif-luxury text-2xl font-semibold text-[#0C0D10]">
                  {lang === "bn" ? "আপনার বার্তা সফলভাবে পাঠানো হয়েছে!" : "Message Received"}
                </h3>
                <p className="text-[13px] sm:text-sm text-[#6E6D68] max-w-md mx-auto">
                  {lang === "bn"
                    ? "আমাদের সাপোর্ট টিম দ্রুততম সময়ের মধ্যে আপনার ফোন নম্বরে অথবা ইমেইলে যোগাযোগ করবে।"
                    : "Our concierge specialists will respond promptly via phone or email."}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-7 py-3 rounded-full bg-brand-primary text-white text-[13px] font-semibold hover:bg-brand-primary/90 transition-all"
                >
                  {lang === "bn" ? "আরেকটি বার্তা পাঠান" : "Send Another Message"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <h3 className="font-editorial text-xl font-bold text-[#0C0D10] mb-2">
                  {lang === "bn" ? "আমাদের বার্তা পাঠান" : "Send a Message"}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-semibold text-[#0C0D10] mb-1.5">
                      {lang === "bn" ? "আপনার নাম *" : "Your Name *"}
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder={lang === "bn" ? "যেমন: তানভীর হাসান" : "e.g. Tanvir Hasan"}
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[13px] font-semibold text-[#0C0D10] mb-1.5">
                      {lang === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-brand-primary transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0C0D10] mb-1.5">
                    {lang === "bn" ? "বিষয় (ঐচ্ছিক)" : "Subject (Optional)"}
                  </label>
                  <input
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder={lang === "bn" ? "যেমন: অর্ডার ডেলিভারি সংক্রান্ত জিজ্ঞাসা" : "e.g. Order delivery inquiry"}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#0C0D10] mb-1.5">
                    {lang === "bn" ? "আপনার বার্তা *" : "Your Message *"}
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder={lang === "bn" ? "আপনার প্রশ্ন বা পরামর্শ বিস্তারিত লিখুন..." : "Write your query or feedback in detail..."}
                    className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-brand-primary transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="px-8 py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
                >
                  <Send className="w-3.5 h-3.5 text-brand-accentBright" />
                  <span>{lang === "bn" ? "বার্তা পাঠিয়ে দিন" : "Send Message"}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}
