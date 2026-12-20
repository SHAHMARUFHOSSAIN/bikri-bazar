"use client";

import { useState, useEffect } from "react";
import { useCMS } from "../../context/CMSContext";
import { useLanguage } from "../../context/LanguageContext";
import { formatPrice, getCategoryImage } from "../../lib/utils";
import ImageUploadField from "./ImageUploadField";
import CMSContentExtended from "./CMSContentExtended";
import { extractBrandColorsFromImage, LUXURY_BRAND_PALETTES } from "../../lib/colorExtractor";
import {
  Image,
  Globe,
  Sliders,
  Plus,
  Trash2,
  Edit,
  Check,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Eye,
  Camera,
  Layers,
  Phone,
  Mail,
  MapPin,
  Tag,
  AlertCircle,
  X,
  CheckCircle2,
  ExternalLink,
  Flame,
  LayoutDashboard,
  Palette,
  Wand2,
  Award
} from "lucide-react";

export default function CMSManager() {
  const { lang, t } = useLanguage();
  const {
    siteSettings,
    updateSiteSettings,
    heroBanners,
    addHeroBanner,
    updateHeroBanner,
    deleteHeroBanner,
    categoriesList,
    categoryMetaList,
    brandsList,
    refreshCMS,
    addCategory,
    updateCategory,
    deleteCategory,
    resetCMS
  } = useCMS();

  const [activeSubTab, setActiveSubTab] = useState("branding"); // 'branding' | 'banners' | 'categories'

  // Branding Form State
  const [brandingForm, setBrandingForm] = useState(siteSettings);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (siteSettings) {
      setBrandingForm(siteSettings);
    }
  }, [siteSettings]);

  const handleSaveBranding = (e) => {
    e.preventDefault();
    updateSiteSettings(brandingForm);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  // Banner Modal State
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    badgeBn: "মেগা অফার",
    badgeEn: "Mega Deal",
    titleBn: "",
    titleEn: "",
    subtitleBn: "",
    subtitleEn: "",
    tagBn: "সীমিত সময়ের অফার",
    tagEn: "Limited Time Offer",
    ctaBn: "শপিং করুন",
    ctaEn: "Shop Now",
    category: "Electronics & Gadgets",
    gradient: "from-slate-900 via-blue-950 to-indigo-900",
    image: "",
    isActive: true
  });

  const handleOpenAddBanner = () => {
    setEditingBannerId(null);
    setBannerForm({
      badgeBn: "মেগা অফার",
      badgeEn: "Mega Deal",
      titleBn: "",
      titleEn: "",
      subtitleBn: "",
      subtitleEn: "",
      tagBn: "সীমিত সময়ের অফার",
      tagEn: "Limited Time Offer",
      ctaBn: "শপিং করুন",
      ctaEn: "Shop Now",
      category: categoriesList[1] || "All Products",
      image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80",
      isActive: true
    });
    setIsBannerModalOpen(true);
  };

  const handleOpenEditBanner = (b) => {
    setEditingBannerId(b.id);
    setBannerForm({
      badgeBn: b.badgeBn || "",
      badgeEn: b.badgeEn || "",
      titleBn: b.titleBn || "",
      titleEn: b.titleEn || "",
      subtitleBn: b.subtitleBn || "",
      subtitleEn: b.subtitleEn || "",
      tagBn: b.tagBn || "",
      tagEn: b.tagEn || "",
      ctaBn: b.ctaBn || "শপিং করুন",
      ctaEn: b.ctaEn || "Shop Now",
      category: b.category || "All Products",
      image: b.image || "",
      isActive: b.isActive !== false
    });
    setIsBannerModalOpen(true);
  };

  const handleBannerSubmit = (e) => {
    e.preventDefault();

    if (editingBannerId) {
      updateHeroBanner(editingBannerId, bannerForm);
    } else {
      addHeroBanner(bannerForm);
    }
    setIsBannerModalOpen(false);
  };

  // Category Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategoryKey, setEditingCategoryKey] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    nameEn: "",
    nameBn: "",
    image: "",
    icon: "ShoppingBag",
    color: "from-blue-600 to-cyan-500",
    count: "নতুন কালেকশন"
  });

  const handleOpenAddCategory = () => {
    setEditingCategoryKey(null);
    setCategoryForm({
      nameEn: "",
      nameBn: "",
      image: "",
      icon: "ShoppingBag",
      color: "from-blue-600 to-cyan-500",
      count: "নতুন কালেকশন"
    });
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (cat) => {
    setEditingCategoryKey(cat.id);
    setCategoryForm({
      dbId: cat.dbId || null,
      nameEn: cat.id || "",
      nameBn: cat.nameBn || cat.id || "",
      image: cat.image || "",
      icon: cat.icon || "ShoppingBag",
      color: cat.color || "from-blue-600 to-cyan-500",
      count: cat.count || "নতুন কালেকশন"
    });
    setIsCategoryModalOpen(true);
  };

  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!categoryForm.nameEn.trim()) {
      alert("Category English Name is required");
      return;
    }
    if (editingCategoryKey) {
      await updateCategory(editingCategoryKey, categoryForm);
    } else {
      await addCategory(categoryForm);
    }
    setIsCategoryModalOpen(false);
    setEditingCategoryKey(null);
    setCategoryForm({
      nameEn: "",
      nameBn: "",
      image: "",
      icon: "ShoppingBag",
      color: "from-blue-600 to-cyan-500",
      count: "নতুন কালেকশন"
    });
  };

  // Brand State & CRUD Handlers
  const [brandForm, setBrandForm] = useState({
    id: null,
    name: "",
    categoryTag: "",
    description: "",
    logo: "",
  });
  const [brandSaving, setBrandSaving] = useState(false);

  const handleBrandSubmit = async (e) => {
    e.preventDefault();
    if (!brandForm.name.trim()) return;
    setBrandSaving(true);
    try {
      const res = await fetch("/api/brands", {
        method: brandForm.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: brandForm.id || undefined,
          name: brandForm.name.trim(),
          categoryTag: brandForm.categoryTag.trim(),
          description: brandForm.description.trim(),
          logo: brandForm.logo || "",
        }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        alert(d.error || "Failed to save brand");
        return;
      }
      setBrandForm({ id: null, name: "", categoryTag: "", description: "", logo: "" });
      await refreshCMS?.();
    } finally {
      setBrandSaving(false);
    }
  };

  const handleDeleteBrand = async (brand) => {
    if (!brand?.id || !confirm(`'${brand.name}' ব্র্যান্ডটি কি মুছে ফেলতে চান?`)) return;
    await fetch(`/api/brands?id=${encodeURIComponent(brand.id)}`, { method: "DELETE" });
    await refreshCMS?.();
  };

  return (
    <div className="space-y-6">
      
      {/* CMS Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab("branding")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === "branding"
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <Image className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "সাইট ব্র্যান্ডিং ও লোগো" : "Identity & Colors"}</span>
          </button>

          <button
            onClick={() => setActiveSubTab("banners")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === "banners"
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "হিরো ব্যানার" : "Hero Slider"} ({heroBanners.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("categories")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === "categories"
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "ক্যাটাগরি" : "Categories"} ({categoriesList.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab("brands")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === "brands"
                ? "bg-brand-primary text-white shadow-sm"
                : "bg-white text-slate-700 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "ব্র্যান্ড ও লোগো" : "Brands & Logos"} ({(brandsList || []).length})</span>
          </button>

          {[
            { id: "sections", label: lang === "bn" ? "সেকশন অর্ডার" : "Section Builder" },
            { id: "pages", label: lang === "bn" ? "ডাইনামিক পেজ" : "Pages & Policies" },
            { id: "faqs", label: lang === "bn" ? "প্রশ্নোত্তর (FAQ)" : "FAQs" },
            { id: "blog", label: lang === "bn" ? "ব্লগ ও মেনু" : "Blog & Menus" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeSubTab === tab.id
                  ? "bg-brand-primary text-white shadow-sm"
                  : "bg-white text-slate-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => {
            if (confirm(lang === "bn" ? "আপনি কি সমস্ত CMS সেটিংস ডিফল্ট মানে রিসেট করতে চান?" : "Are you sure you want to reset all CMS settings to defaults?")) {
              resetCMS();
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-300 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === "bn" ? "ডিফল্ট রিসেট করুন" : "Reset to Default"}</span>
        </button>
      </div>

      {["sections", "pages", "faqs", "blog"].includes(activeSubTab) && (
        <CMSContentExtended activePanel={activeSubTab} />
      )}

      {/* ======================================================== */}
      {/* 1. BRANDING & LOGO / FAVICON SETTINGS                    */}
      {/* ======================================================== */}
      {activeSubTab === "branding" && (
        <form onSubmit={handleSaveBranding} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Visual Preview Box */}
            <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-xs space-y-4">
              <h3 className="font-editorial text-sm font-bold text-slate-900 flex items-center gap-2">
                <Eye className="w-4 h-4 text-blue-600" />
                <span>{lang === "bn" ? "লাইভ লোগো ও প্রিভিউ" : "Live Logo & Brand Preview"}</span>
              </h3>

              {/* Live Header Logo & Wordmark Preview */}
              <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] flex items-center gap-3">
                {brandingForm.logoUrl ? (
                  <div className="h-10 px-1.5 rounded-xl bg-white border border-[#E6E2D8] flex items-center justify-center overflow-hidden shrink-0">
                    <img
                      src={brandingForm.logoUrl}
                      alt="Logo Preview"
                      className="h-8 w-auto object-contain"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      backgroundColor: brandingForm.brandPrimaryColor || "#0C0D10",
                      boxShadow: `0 0 0 1px ${(brandingForm.brandAccentColor || "#B58D3D")}55`,
                    }}
                    className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs shrink-0"
                  >
                    <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6" aria-hidden="true">
                      <path
                        d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13"
                        stroke={brandingForm.brandAccentColor || "#D4AF37"}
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
                        stroke={brandingForm.brandAccentColor || "#D4AF37"}
                        strokeWidth="1.65"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>
                )}

                <span
                  style={{ backgroundColor: `${brandingForm.brandAccentColor || "#B58D3D"}50` }}
                  className="w-[1px] h-7 shrink-0"
                />

                <div>
                  <span className="font-editorial text-lg font-extrabold tracking-tight block leading-tight">
                    {(() => {
                      const title = (lang === "bn" ? brandingForm.siteNameBn : brandingForm.siteName) || "BIKRI BAZAR";
                      const words = title.trim().split(/\s+/);
                      if (words.length >= 2) {
                        const last = words.pop();
                        return (
                          <>
                            <span style={{ color: brandingForm.brandPrimaryColor || "#0C0D10" }}>
                              {words.join(" ")}{" "}
                            </span>
                            <span style={{ color: brandingForm.brandAccentColor || "#B58D3D" }}>
                              {last}
                            </span>
                          </>
                        );
                      }
                      return <span style={{ color: brandingForm.brandPrimaryColor || "#0C0D10" }}>{title}</span>;
                    })()}
                  </span>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      style={{ backgroundColor: brandingForm.brandAccentColor || "#B58D3D" }}
                      className="w-2.5 h-[1.5px] rounded-full"
                    />
                    <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#6E6D68] block leading-tight">
                      {(lang === "bn" ? brandingForm.taglineBn : brandingForm.tagline) || "বিক্রি বাজার • অনলাইন শপ"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Favicon Preview */}
              <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white border border-gray-300 flex items-center justify-center p-1 shadow-xs">
                  {brandingForm.faviconUrl ? (
                    <img src={brandingForm.faviconUrl} alt="Favicon" className="w-full h-full object-contain" />
                  ) : (
                    <Globe className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-800 block">
                    {lang === "bn" ? "ব্রাউজার ফ্যাভিকন" : "Browser Favicon"}
                  </span>
                  <span className="text-[10px] text-gray-500">
                    {brandingForm.faviconUrl ? "কাস্টম ফ্যাভিকন সেট করা আছে" : "ডিফল্ট আইকন ব্যবহৃত হচ্ছে"}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-200 text-[11px] text-blue-800 leading-relaxed space-y-1">
                <strong>💡 টিপস:</strong> নতুন লোগো আপলোড করলে সিস্টেম অটোমেটিক লোগোর মূল রঙ সংগ্রহ করে হেডারের লেখার কালার ম্যাচ করে দেবে!
              </div>
            </div>

            {/* Inputs Section */}
            <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-gray-200 shadow-xs space-y-4 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "সাইটের নাম (ইংরেজি) *" : "Site Name (English) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandingForm.siteName}
                    onChange={(e) => setBrandingForm({ ...brandingForm, siteName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "সাইটের নাম (বাংলা) *" : "Site Name (Bengali) *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandingForm.siteNameBn}
                    onChange={(e) => setBrandingForm({ ...brandingForm, siteNameBn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "ট্যাগলাইন (ইংরেজি)" : "Tagline (English)"}
                  </label>
                  <input
                    type="text"
                    value={brandingForm.tagline}
                    onChange={(e) => setBrandingForm({ ...brandingForm, tagline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "ট্যাগলাইন (বাংলা)" : "Tagline (Bengali)"}
                  </label>
                  <input
                    type="text"
                    value={brandingForm.taglineBn}
                    onChange={(e) => setBrandingForm({ ...brandingForm, taglineBn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              {/* Logo and Favicon Direct Upload */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <ImageUploadField
                  label={lang === "bn" ? "লোগো ছবি আপলোড (Logo Image)" : "Logo Image Upload"}
                  subLabel="লোগো আপলোড করলে রঙ অটো-সিঙ্ক হবে"
                  value={brandingForm.logoUrl}
                  onChange={async (val) => {
                    if (val && brandingForm.autoSyncLogoColors !== false) {
                      const extracted = await extractBrandColorsFromImage(val);
                      setBrandingForm((prev) => ({
                        ...prev,
                        logoUrl: val,
                        brandPrimaryColor: extracted.primary,
                        brandAccentColor: extracted.accent,
                      }));
                    } else {
                      setBrandingForm((prev) => ({ ...prev, logoUrl: val }));
                    }
                  }}
                  maxDimension={500}
                  aspect="logo"
                  placeholder="কম্পিউটার থেকে লোগো ফাইল আপলোড করুন"
                />

                <ImageUploadField
                  label={lang === "bn" ? "ব্রাউজার ফ্যাভিকন আপলোড (Favicon Upload)" : "Favicon Image Upload"}
                  subLabel="ব্রাউজার ট্যাবে যে আইকন প্রদর্শিত হয়"
                  value={brandingForm.faviconUrl}
                  onChange={(val) => setBrandingForm({ ...brandingForm, faviconUrl: val })}
                  maxDimension={128}
                  aspect="square"
                  placeholder="কম্পিউটার থেকে ফ্যাভিকন (.ico / .png) আপলোড করুন"
                />
              </div>

              {/* Brand Color Harmony & Auto-Sync from Logo */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-gray-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-slate-900">
                    <Palette className="w-4 h-4 text-amber-600" />
                    <span>{lang === "bn" ? "লোগো ও হেডার কালার থিম (Brand Colors)" : "Logo & Header Brand Palette"}</span>
                  </div>

                  {brandingForm.logoUrl && (
                    <button
                      type="button"
                      onClick={async () => {
                        const extracted = await extractBrandColorsFromImage(brandingForm.logoUrl);
                        setBrandingForm((prev) => ({
                          ...prev,
                          brandPrimaryColor: extracted.primary,
                          brandAccentColor: extracted.accent,
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold transition-colors"
                    >
                      <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                      <span>{lang === "bn" ? "লোগো থেকে কালার নিন" : "Auto-Match Logo"}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-gray-200 cursor-pointer">
                    <div>
                      <span className="font-bold text-slate-800 block">
                        {lang === "bn" ? "প্রাইমারি কালার (প্রথম অংশ)" : "Primary Color (First Word)"}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">
                        {brandingForm.brandPrimaryColor || "#0C0D10"}
                      </span>
                    </div>
                    <input
                      type="color"
                      value={brandingForm.brandPrimaryColor || "#0C0D10"}
                      onChange={(e) => setBrandingForm({ ...brandingForm, brandPrimaryColor: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer bg-transparent"
                    />
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-xl bg-white border border-gray-200 cursor-pointer">
                    <div>
                      <span className="font-bold text-slate-800 block">
                        {lang === "bn" ? "অ্যাকসেন্ট কালার (দ্বিতীয় অংশ)" : "Accent Color (Second Word)"}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">
                        {brandingForm.brandAccentColor || "#B58D3D"}
                      </span>
                    </div>
                    <input
                      type="color"
                      value={brandingForm.brandAccentColor || "#B58D3D"}
                      onChange={(e) => setBrandingForm({ ...brandingForm, brandAccentColor: e.target.value })}
                      className="w-9 h-9 rounded-lg border border-gray-200 cursor-pointer bg-transparent"
                    />
                  </label>
                </div>

                {/* Preset Palettes */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    {lang === "bn" ? "প্রিসেট থিম:" : "Presets:"}
                  </span>
                  {LUXURY_BRAND_PALETTES.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setBrandingForm({
                          ...brandingForm,
                          brandPrimaryColor: preset.primary,
                          brandAccentColor: preset.accent,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-[11px] font-semibold text-slate-800 transition-colors"
                    >
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: preset.primary }} />
                      <span className="w-2.5 h-2.5 rounded-full -ml-1 border border-white" style={{ backgroundColor: preset.accent }} />
                      <span>{lang === "bn" ? preset.nameBn : preset.nameEn}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "কাস্টমার কেয়ার হটলাইন *" : "Hotline Number *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandingForm.hotline || ""}
                    onChange={(e) => setBrandingForm({ ...brandingForm, hotline: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "WhatsApp অর্ডার ও চ্যাট নম্বর *" : "WhatsApp Order & Chat Number *"}
                  </label>
                  <input
                    type="text"
                    required
                    value={brandingForm.whatsappNumber || ""}
                    onChange={(e) => setBrandingForm({ ...brandingForm, whatsappNumber: e.target.value })}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-400 focus:outline-none focus:border-emerald-600 font-bold"
                  />
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    {lang === "bn" ? "প্রোডাক্ট পেজ ও লাইভ চ্যাটে ব্যবহৃত হবে" : "Used on product order & live WhatsApp chat buttons"}
                  </span>
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "অফিসিয়াল ইমেইল *" : "Official Email *"}
                  </label>
                  <input
                    type="email"
                    required
                    value={brandingForm.email || ""}
                    onChange={(e) => setBrandingForm({ ...brandingForm, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600 font-bold"
                  />
                </div>
              </div>

              {/* Office Address */}
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  {lang === "bn" ? "হেড অফিস ঠিকানা (বাংলা)" : "Office Address (Bengali)"}
                </label>
                <input
                  type="text"
                  value={brandingForm.address}
                  onChange={(e) => setBrandingForm({ ...brandingForm, address: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600"
                />
              </div>

              {/* Announcement Top Bar text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "টপ বার নোটিশ (বাংলা)" : "Top Bar Notice (Bengali)"}
                  </label>
                  <input
                    type="text"
                    value={brandingForm.topBarTextBn}
                    onChange={(e) => setBrandingForm({ ...brandingForm, topBarTextBn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    {lang === "bn" ? "টপ বার নোটিশ (ইংরেজি)" : "Top Bar Notice (English)"}
                  </label>
                  <input
                    type="text"
                    value={brandingForm.topBarTextEn}
                    onChange={(e) => setBrandingForm({ ...brandingForm, topBarTextEn: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                {saveSuccess ? (
                  <span className="text-emerald-600 font-bold flex items-center gap-1.5 text-xs">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{lang === "bn" ? "সেটিংস সফলভাবে সংরক্ষিত হয়েছে!" : "Settings saved successfully!"}</span>
                  </span>
                ) : <span />}

                <button
                  type="submit"
                  className="px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md transition-all flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>{lang === "bn" ? "ব্র্যান্ডিং সংরক্ষণ করুন" : "Save Branding Settings"}</span>
                </button>
              </div>

            </div>
          </div>
        </form>
      )}

      {/* ======================================================== */}
      {/* 2. HERO BANNER SLIDER MANAGER                            */}
      {/* ======================================================== */}
      {activeSubTab === "banners" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-lg font-bold text-slate-900">
                {lang === "bn" ? "হিরো স্লাইডার ব্যানারসমূহ" : "Hero Carousel Banners"}
              </h3>
              <p className="text-xs text-gray-500">
                {lang === "bn"
                  ? "হোমপেজের মূল স্লাইডারে প্রদর্শিত ব্যানার যোগ, এডিট বা ডিলিট করুন"
                  : "Manage, create, or reorder promotional slides displayed on the homepage"}
              </p>
            </div>

            <button
              onClick={handleOpenAddBanner}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === "bn" ? "নতুন ব্যানার যোগ" : "Add New Slide"}</span>
            </button>
          </div>

          {/* Banners Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {heroBanners.map((b, idx) => (
              <div
                key={b.id || idx}
                className={`bg-white rounded-3xl border overflow-hidden shadow-xs flex flex-col justify-between transition-all ${
                  b.isActive !== false ? "border-gray-200" : "border-gray-200 opacity-60"
                }`}
              >
                {/* Banner Thumbnail Preview */}
                <div className="relative h-44 overflow-hidden bg-slate-900">
                  {b.image && (
                    <img
                      src={b.image}
                      alt={b.titleEn || b.titleBn}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                  
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-400 text-slate-900">
                      {b.badgeBn || b.badgeEn}
                    </span>
                    {b.tagBn && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-white/20 text-white backdrop-blur-sm">
                        {b.tagBn}
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h4 className="font-editorial text-sm font-bold line-clamp-1">
                      {b.titleBn || b.titleEn || b.badgeBn || b.badgeEn || b.category || (lang === "bn" ? "ব্যানার স্লাইড" : "Visual Banner Slide")}
                    </h4>
                    {(b.subtitleBn || b.subtitleEn) && (
                      <p className="text-[10px] text-gray-300 line-clamp-1">
                        {b.subtitleBn || b.subtitleEn}
                      </p>
                    )}
                  </div>
                </div>

                {/* Banner Meta and Actions */}
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[11px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                      {b.category}
                    </span>
                    <button
                      onClick={() => updateHeroBanner(b.id, { isActive: !b.isActive })}
                      className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        b.isActive !== false ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {b.isActive !== false ? "সক্রিয় (Active)" : "নিষ্ক্রিয় (Inactive)"}
                    </button>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={() => handleOpenEditBanner(b)}
                      className="px-3 py-1.5 rounded-lg border border-gray-300 text-slate-700 hover:bg-gray-50 text-xs font-bold flex items-center gap-1"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>{lang === "bn" ? "এডিট" : "Edit"}</span>
                    </button>

                    <button
                      onClick={() => {
                        if (confirm("এই ব্যানারটি কি মুছে ফেলতে চান?")) {
                          deleteHeroBanner(b.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* 3. CATEGORY MANAGER                                      */}
      {/* ======================================================== */}
      {activeSubTab === "categories" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-lg font-bold text-slate-900">
                {lang === "bn" ? "সকল ক্যাটাগরি সমূহ" : "Product Categories"}
              </h3>
              <p className="text-xs text-gray-500">
                {lang === "bn"
                  ? "ক্যাটাগরি যোগ, ছবি পরিবর্তন, এডিট ও ডিলিট করুন যা সরাসরি সাইটের হোমপেজ ও মেনুতে দেখা যাবে"
                  : "Create, edit, upload images or delete categories reflected live on homepage & navigation"}
              </p>
            </div>

            <button
              onClick={handleOpenAddCategory}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === "bn" ? "নতুন ক্যাটাগরি যোগ" : "Add New Category"}</span>
            </button>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categoryMetaList.map((cat) => (
              <div
                key={cat.id}
                className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex items-center justify-between gap-3 group hover:border-blue-400 transition-all"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-gray-200 shrink-0">
                    <img
                      src={cat.image || getCategoryImage(cat)}
                      alt={cat.id}
                      onError={(e) => {
                        const fb = getCategoryImage(cat);
                        if (e.currentTarget.src !== fb) e.currentTarget.src = fb;
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{cat.id}</h4>
                    <span className="text-[11px] text-blue-600 font-semibold block truncate">{cat.nameBn}</span>
                    <span className="text-[10px] text-gray-400 font-medium block truncate">{cat.count}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEditCategory(cat)}
                    className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                    title="Edit Category & Image"
                  >
                    <Edit className="w-4 h-4" />
                  </button>

                  {cat.id !== "All Products" && (
                    <button
                      onClick={() => {
                        if (confirm(`'${cat.id}' ক্যাটাগরি কি মুছে ফেলতে চান?`)) {
                          deleteCategory(cat.id);
                        }
                      }}
                      className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete Category"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: BRANDS & LOGOS MANAGER                             */}
      {/* ======================================================== */}
      {activeSubTab === "brands" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
          <form
            onSubmit={handleBrandSubmit}
            className="lg:col-span-5 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4 text-xs"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="font-editorial text-base font-bold text-slate-900">
                {brandForm.id ? "Edit Brand & Image" : "Add New Brand"}
              </h3>
              {brandForm.id && (
                <button
                  type="button"
                  onClick={() => setBrandForm({ id: null, name: "", categoryTag: "", description: "", logo: "" })}
                  className="text-[11px] font-bold text-rose-600 hover:underline"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="block font-bold mb-1">Brand Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Samsung, Aarong"
                value={brandForm.name}
                onChange={(e) => setBrandForm({ ...brandForm, name: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
              />
            </div>

            <div>
              <label className="block font-bold mb-1">Category Tag / Subtitle</label>
              <input
                type="text"
                placeholder="e.g. Electronics, Footwear"
                value={brandForm.categoryTag}
                onChange={(e) => setBrandForm({ ...brandForm, categoryTag: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
            </div>

            <ImageUploadField
              label="Brand Image / Logo (ছবি আপলোড / লিংক)"
              value={brandForm.logo}
              onChange={(val) => setBrandForm({ ...brandForm, logo: val })}
              aspect="square"
              maxDimension={600}
              placeholder="https://images.unsplash.com/..."
            />

            <div>
              <label className="block font-bold mb-1">Description (ঐচ্ছিক)</label>
              <textarea
                rows={2}
                placeholder="Short brand note..."
                value={brandForm.description}
                onChange={(e) => setBrandForm({ ...brandForm, description: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300"
              />
            </div>

            <button
              type="submit"
              disabled={brandSaving}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all disabled:opacity-50"
            >
              {brandSaving ? "Saving..." : brandForm.id ? "Save Brand Changes" : "Add Brand"}
            </button>
          </form>

          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-editorial text-base font-bold text-slate-900">
                  {lang === "bn" ? "স্টোরের ব্র্যান্ডসমূহ" : "Active Store Brands"}
                </h3>
                <p className="text-xs text-gray-500">
                  {lang === "bn"
                    ? "ব্র্যান্ডের ছবি বা নাম পরিবর্তন করতে Edit বাটনে ক্লিক করুন।"
                    : "Click Edit on any brand to upload or change its logo/image."}
                </p>
              </div>
              <span className="text-xs font-bold text-gray-500">{(brandsList || []).length} brands</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(brandsList || []).map((b) => (
                <div
                  key={b.id || b.name}
                  className="p-3.5 rounded-xl border border-gray-200 bg-gray-50/70 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-gray-200 shrink-0 flex items-center justify-center">
                      {b.logo ? (
                        <img
                          src={b.logo}
                          alt={b.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.style.display = "none";
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Award className="w-5 h-5 text-amber-500" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 truncate">{b.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{b.category || "Official Partner"}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setBrandForm({
                          id: b.id,
                          name: b.name || "",
                          categoryTag: b.category || "",
                          description: b.description || "",
                          logo: b.logo || "",
                        })
                      }
                      className="p-1.5 text-gray-500 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                      title="Edit Brand & Image"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteBrand(b)}
                      className="p-1.5 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      title="Delete Brand"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* BANNER ADD / EDIT MODAL                                  */}
      {/* ======================================================== */}
      {isBannerModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
              <h3 className="font-editorial text-lg font-bold text-slate-900">
                {editingBannerId ? "Edit Hero Banner Slide" : "Add New Hero Banner Slide"}
              </h3>
              <button
                onClick={() => setIsBannerModalOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBannerSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Title (English) <span className="font-normal text-gray-400">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={bannerForm.titleEn}
                    onChange={(e) => setBannerForm({ ...bannerForm, titleEn: e.target.value })}
                    placeholder="e.g. Smart Lifestyle Gadgets"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Title (Bengali) <span className="font-normal text-gray-400">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={bannerForm.titleBn}
                    onChange={(e) => setBannerForm({ ...bannerForm, titleBn: e.target.value })}
                    placeholder="যেমন: স্মার্ট লাইফস্টাইল গ্যাজেট"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Subtitle (English)</label>
                  <input
                    type="text"
                    value={bannerForm.subtitleEn}
                    onChange={(e) => setBannerForm({ ...bannerForm, subtitleEn: e.target.value })}
                    placeholder="e.g. Up to 40% discount on top devices"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Subtitle (Bengali)</label>
                  <input
                    type="text"
                    value={bannerForm.subtitleBn}
                    onChange={(e) => setBannerForm({ ...bannerForm, subtitleBn: e.target.value })}
                    placeholder="যেমন: সেরা গ্যাজেটে ৪০% পর্যন্ত সাশ্রয়"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Badge Text (Bengali/EN)</label>
                  <input
                    type="text"
                    value={bannerForm.badgeBn}
                    onChange={(e) => setBannerForm({ ...bannerForm, badgeBn: e.target.value })}
                    placeholder="যেমন: মেগা অফার"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Discount Tag</label>
                  <input
                    type="text"
                    value={bannerForm.tagBn}
                    onChange={(e) => setBannerForm({ ...bannerForm, tagBn: e.target.value })}
                    placeholder="যেমন: আপ টু ৪০% ডিসকাউন্ট"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Target Category Link</label>
                  <select
                    value={bannerForm.category}
                    onChange={(e) => setBannerForm({ ...bannerForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                  >
                    {categoriesList.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Button Text (CTA)</label>
                  <input
                    type="text"
                    value={bannerForm.ctaBn}
                    onChange={(e) => setBannerForm({ ...bannerForm, ctaBn: e.target.value })}
                    placeholder="যেমন: শপিং করুন"
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                  />
                </div>
              </div>

              <ImageUploadField
                label={lang === "bn" ? "ব্যানারের ব্যাকগ্রাউন্ড ছবি আপলোড (Banner Image)" : "Banner Background Image"}
                subLabel="কম্পিউটার বা মোবাইল থেকে ব্যানার ছবি আপলোড করুন"
                required={true}
                value={bannerForm.image}
                onChange={(val) => setBannerForm({ ...bannerForm, image: val })}
                maxDimension={1200}
                aspect="banner"
                placeholder="ব্যানার ছবি আপলোড করতে ক্লিক করুন (বা ড্র্যাগ করুন)"
              />

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="bannerActive"
                  checked={bannerForm.isActive}
                  onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                />
                <label htmlFor="bannerActive" className="font-bold cursor-pointer">
                  স্লাইডার সক্রিয় থাকবে (Active on Live Storefront)
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsBannerModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  {editingBannerId ? "Save Changes" : "Create Slide"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CATEGORY ADD / EDIT MODAL                                */}
      {/* ======================================================== */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl border border-gray-200">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-4">
              <h3 className="font-editorial text-lg font-bold text-slate-900">
                {editingCategoryKey ? "Edit Store Category" : "Add New Store Category"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsCategoryModalOpen(false);
                  setEditingCategoryKey(null);
                }}
                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCategorySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">Category Name (English) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sports & Fitness"
                  value={categoryForm.nameEn}
                  onChange={(e) => setCategoryForm({ ...categoryForm, nameEn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Category Name (Bengali) *</label>
                <input
                  type="text"
                  required
                  placeholder="যেমন: খেলাধুলা ও ফিটনেস"
                  value={categoryForm.nameBn}
                  onChange={(e) => setCategoryForm({ ...categoryForm, nameBn: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-bold"
                />
              </div>

              <ImageUploadField
                label="Category Cover Image (ছবি আপলোড / লিংক)"
                value={categoryForm.image}
                onChange={(val) => setCategoryForm({ ...categoryForm, image: val })}
                aspect="square"
                maxDimension={800}
                placeholder="https://images.unsplash.com/..."
              />

              <div>
                <label className="block font-bold mb-1">Category Icon (আইকন)</label>
                <select
                  value={categoryForm.icon}
                  onChange={(e) => setCategoryForm({ ...categoryForm, icon: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 font-semibold"
                >
                  <option value="Smartphone">Smartphone (ইলেকট্রনিক্স ও গ্যাজেট)</option>
                  <option value="Shirt">Shirt (পুরুষদের ফ্যাশন)</option>
                  <option value="Gem">Gem (মহিলাদের ফ্যাশন ও জুয়েলারি)</option>
                  <option value="Leaf">Leaf (অর্গানিক ও গ্রোসারি)</option>
                  <option value="UtensilsCrossed">Kitchen (গৃহস্থালি ও রান্নাঘর)</option>
                  <option value="Sparkles">Sparkles (স্বাস্থ্য ও রূপচর্চা)</option>
                  <option value="Baby">Baby (শিশুদের পণ্য ও খেলনা)</option>
                  <option value="Watch">Watch (ঘড়ি ও অ্যাক্সেসরিজ)</option>
                  <option value="Headphones">Headphones (অডিও গ্যাজেট)</option>
                  <option value="Dumbbell">Fitness (স্পোর্টস ও ফিটনেস)</option>
                  <option value="Sofa">Furniture (ফার্নিচার ও ডেকোর)</option>
                  <option value="Gift">Gift (গিফট কম্বো)</option>
                  <option value="ShoppingBag">Shopping Bag (ডিফল্ট)</option>
                </select>
              </div>

              <div>
                <label className="block font-bold mb-1">Tagline / Item Count</label>
                <input
                  type="text"
                  value={categoryForm.count}
                  onChange={(e) => setCategoryForm({ ...categoryForm, count: e.target.value })}
                  placeholder="যেমন: ৫০+ নতুন পণ্য"
                  className="w-full px-3 py-2 rounded-xl border border-gray-300"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => {
                    setIsCategoryModalOpen(false);
                    setEditingCategoryKey(null);
                  }}
                  className="px-4 py-2 rounded-xl border border-gray-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700"
                >
                  {editingCategoryKey ? "Save Changes" : "Add Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
