"use client";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import FAQSection from "../../components/FAQSection";
import { useLanguage } from "../../context/LanguageContext";

export default function FAQPage() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col justify-between">
      <Navbar />
      <main className="flex-1 py-6">
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}
