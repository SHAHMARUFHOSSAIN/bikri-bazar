"use client";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import MobileBottomNav from "../../components/MobileBottomNav";
import { useCMS } from "../../context/CMSContext";
import { useLanguage } from "../../context/LanguageContext";

export default function BlogPage() {
  const { blogPosts } = useCMS();
  const { lang } = useLanguage();

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 flex-1 w-full space-y-8">
        <LuxuryBreadcrumb items={[{ label: lang === "bn" ? "জার্নাল ও ব্লগ" : "Editorial Journal" }]} />
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-accent block">
            BIKRI BAZAR JOURNAL
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold">
            {lang === "bn" ? "গাইড, লাইফস্টাইল ও পণ্যের গল্প" : "Buying Guides & Stories"}
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(blogPosts || []).map((post) => (
            <article key={post.id} className="bg-white rounded-3xl overflow-hidden border border-[#E6E2D8] flex flex-col">
              {post.coverImage && (
                <img src={post.coverImage} alt={post.titleEn} className="w-full h-56 object-cover bg-[#F3F1EC]" />
              )}
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-accent">{post.tags || "Editorial"}</span>
                  <h2 className="font-editorial text-xl font-bold text-brand-primary">
                    {lang === "bn" ? (post.titleBn || post.titleEn) : post.titleEn}
                  </h2>
                  <p className="text-xs text-[#6E6D68] leading-relaxed">
                    {lang === "bn" ? (post.contentBn || post.contentEn) : post.contentEn}
                  </p>
                </div>
                <div className="text-[11px] text-[#6E6D68] pt-3 border-t border-[#E6E2D8]">
                  By {post.authorName}
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <MobileBottomNav />
    </div>
  );
}
