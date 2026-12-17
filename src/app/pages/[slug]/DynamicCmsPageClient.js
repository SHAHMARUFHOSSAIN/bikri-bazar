"use client";

import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import LuxuryBreadcrumb from "../../../components/LuxuryBreadcrumb";
import CartDrawer from "../../../components/CartDrawer";
import WishlistDrawer from "../../../components/WishlistDrawer";
import MobileBottomNav from "../../../components/MobileBottomNav";
import { useCMS } from "../../../context/CMSContext";
import { useLanguage } from "../../../context/LanguageContext";

export default function DynamicCmsPageClient({ slug, initialPage }) {
  const { cmsPages } = useCMS();
  const { lang } = useLanguage();

  const livePage = (cmsPages || []).find((p) => p.slug === slug);
  const page =
    livePage && String(livePage.contentEn || "").length >= String(initialPage?.contentEn || "").length
      ? livePage
      : initialPage || livePage;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex-1 w-full space-y-6">
        <LuxuryBreadcrumb items={[{ label: page ? (lang === "bn" ? page.titleBn || page.titleEn : page.titleEn) : slug }]} />
        {!page ? (
          <div className="bg-white p-10 rounded-3xl border border-[#E6E2D8] text-center space-y-2">
            <h1 className="font-editorial text-2xl font-bold">Page Not Found</h1>
            <p className="text-[13px] text-[#6E6D68]">
              Manage dynamic CMS pages inside Admin Portal → CMS → Pages & Policies.
            </p>
          </div>
        ) : (
          <article className="bg-white p-8 sm:p-12 rounded-3xl border border-[#E6E2D8] space-y-5">
            <h1 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-brand-primary">
              {lang === "bn" ? page.titleBn || page.titleEn : page.titleEn}
            </h1>
            <div className="text-sm text-[#6E6D68] leading-relaxed whitespace-pre-line">
              {lang === "bn" ? page.contentBn || page.contentEn : page.contentEn}
            </div>
          </article>
        )}
      </main>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <MobileBottomNav />
    </div>
  );
}
