"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { categoryMeta as defaultCategoryMeta, categories as defaultCategories } from "../lib/data";
import { topBrands as defaultBrands } from "../lib/bdData";
import { extractBrandColorsFromImage, hexToRgbChannels, brightenForDarkBg } from "../lib/colorExtractor";

const CMSContext = createContext();

export const defaultSiteSettings = {
  siteName: "BIKRI BAZAR",
  siteNameBn: "বিক্রি বাজার",
  tagline: "Online Shopping Bangladesh",
  taglineBn: "বিক্রি বাজার • অনলাইন শপ",
  logoUrl: "",
  faviconUrl: "",
  brandPrimaryColor: "#0C0D10",
  brandAccentColor: "#B58D3D",
  autoSyncLogoColors: true,
  hotline: "09612-000777",
  email: "support@bikribazar.com",
  whatsappNumber: "+8801712000777",
  address: "ধানমন্ডি ২৭, ঢাকা - ১২০৯, বাংলাদেশ",
  addressEn: "House 42, Road 27, Dhanmondi, Dhaka - 1209, Bangladesh",
  topBarTextBn: "ক্যাশ অন ডেলিভারি সারা বাংলাদেশে",
  topBarTextEn: "Cash on Delivery Nationwide in Bangladesh",
  couponCode: "BIKRI10",
  couponDiscount: 10,
  freeDeliveryThreshold: 1500,
  defaultCurrency: "BDT",
  usdRate: 120,
  taxPercent: 0,
  orderIdPrefix: "BB-",
  maintenanceMode: false,
  marketingTagsJson: "{}",
  promoPopupJson: "{}",
  socialLinksJson: "{}",
};

export const defaultHeroBanners = [
  {
    id: "banner-1",
    badgeBn: "মেগা গ্যাজেট ধামাকা",
    badgeEn: "Mega Gadget Deals",
    titleBn: "স্মার্ট লাইফস্টাইল ও লেটেস্ট গ্যাজেট কালেকশন",
    titleEn: "Smart Lifestyle & Latest Gadgets Collection",
    subtitleBn: "স্মার্টওয়াচ, ট্রু-ওয়্যারলেস ইয়ারবাডস ও ফাস্ট চার্জিং পাওয়ার ব্যাংকে আকর্ষণীয় ছাড়!",
    subtitleEn: "Exciting discounts on smartwatches, TWS earbuds, and fast-charging power banks!",
    tagBn: "আপ টু ৪০% ডিসকাউন্ট",
    tagEn: "Up to 40% OFF",
    ctaBn: "গ্যাজেট কালেকশন দেখুন",
    ctaEn: "Shop Gadgets",
    category: "Electronics & Gadgets",
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=1000&q=80",
    isActive: true,
  },
  {
    id: "banner-2",
    badgeBn: "ট্রেন্ডি ফ্যাশন ফেস্ট",
    badgeEn: "Trendy Fashion Fest",
    titleBn: "উৎসবের প্রিমিয়াম পাঞ্জাবি, শাড়ি ও এক্সক্লুসিভ কালেকশন",
    titleEn: "Festive Premium Panjabi, Sarees & Exclusive Apparel",
    subtitleBn: "১০০% প্রিমিয়াম সুতি হ্যান্ডলুম ও আকর্ষণীয় ট্রেন্ডি পোশাকে সাজুন নিজের মতো!",
    subtitleEn: "Dress in comfort with 100% premium handloom cotton and vibrant designer wear!",
    tagBn: "নতুন কালেকশন ইন-স্টক",
    tagEn: "New Arrivals In-Stock",
    ctaBn: "ফ্যাশন ডিলস দেখুন",
    ctaEn: "Shop Fashion",
    category: "Men's Fashion",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80",
    isActive: true,
  },
  {
    id: "banner-3",
    badgeBn: "খাঁটি ও স্বাস্থ্যকর সমাধান",
    badgeEn: "Pure & Organic Living",
    titleBn: "সুন্দরবনের খাঁটি মধু, ঘানি ভাঙা তেল ও কিচেন সামগ্রী",
    titleEn: "Pure Sundarban Honey, Mustard Oil & Kitchenware",
    subtitleBn: "পরিবারের সুস্বাস্থ্য নিশ্চিত করতে সম্পূর্ণ নির্ভেজাল ও অর্গানিক পণ্য এক ঠিকানায়।",
    subtitleEn: "Ensure your family's health with 100% unadulterated organic groceries & appliances.",
    tagBn: "সরাসরি মাঠ থেকে সংগৃহীত",
    tagEn: "Harvested Direct from Source",
    ctaBn: "মুদি ও কিচেন বাজার",
    ctaEn: "Shop Groceries",
    category: "Grocery & Organic",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80",
    isActive: true,
  },
];

export function CMSProvider({ children }) {
  const [siteSettings, setSiteSettings] = useState(defaultSiteSettings);
  const [heroBanners, setHeroBanners] = useState(defaultHeroBanners);
  const [categoriesList, setCategoriesList] = useState(defaultCategories);
  const [categoryMetaList, setCategoryMetaList] = useState(defaultCategoryMeta);
  const [brandsList, setBrandsList] = useState(defaultBrands);
  const [homepageSections, setHomepageSections] = useState([]);
  const [cmsPages, setCmsPages] = useState([]);
  const [faqsList, setFaqsList] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [menus, setMenus] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const loadFromBackend = async () => {
    try {
      const res = await fetch("/api/cms", { cache: "no-store" });
      if (!res.ok) return false;
      const data = await res.json();

      if (data.siteSettings) {
        const merged = { ...defaultSiteSettings, ...data.siteSettings };
        setSiteSettings(merged);
        try { localStorage.setItem("bikri_bazar_cms_settings", JSON.stringify(merged)); } catch {}
      }
      if (Array.isArray(data.heroBanners) && data.heroBanners.length > 0) {
        setHeroBanners(data.heroBanners);
        try { localStorage.setItem("bikri_bazar_cms_banners", JSON.stringify(data.heroBanners)); } catch {}
      }
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        const nextCatNames = ["All Products", ...data.categories.map((c) => c.name)];
        const nextCatMeta = data.categories.map((c) => ({
          id: c.name,
          dbId: c.id,
          nameBn: c.nameBn,
          image: c.image || "",
          icon: c.icon || "ShoppingBag",
          color: c.color || "from-slate-800 to-slate-600",
          count: c.countLabel || "নতুন কালেকশন",
        }));
        setCategoriesList(nextCatNames);
        setCategoryMetaList(nextCatMeta);
        try {
          localStorage.setItem("bikri_bazar_cms_categories", JSON.stringify(nextCatNames));
          localStorage.setItem("bikri_bazar_cms_category_meta", JSON.stringify(nextCatMeta));
        } catch {}
      }
      if (Array.isArray(data.brands) && data.brands.length > 0) {
        const nextBrands = data.brands.map((b) => ({
          id: b.id,
          name: b.name,
          slug: b.slug,
          category: b.categoryTag || "Official Partner",
          logo: b.logo || "",
          description: b.description || "",
        }));
        setBrandsList(nextBrands);
        try {
          localStorage.setItem("bikri_bazar_cms_brands", JSON.stringify(nextBrands));
        } catch {}
      }
      if (Array.isArray(data.homepageSections)) setHomepageSections(data.homepageSections);
      if (Array.isArray(data.pages)) setCmsPages(data.pages);
      if (Array.isArray(data.faqs)) setFaqsList(data.faqs);
      if (Array.isArray(data.blogPosts)) setBlogPosts(data.blogPosts);
      if (Array.isArray(data.menus)) setMenus(data.menus);
      return true;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem("bikri_bazar_cms_settings");
      if (storedSettings) {
        const parsed = JSON.parse(storedSettings);
        const merged = { ...defaultSiteSettings, ...parsed };
        setSiteSettings(merged);
      }
      const storedBanners = localStorage.getItem("bikri_bazar_cms_banners");
      if (storedBanners) setHeroBanners(JSON.parse(storedBanners));

      const storedCategories = localStorage.getItem("bikri_bazar_cms_categories");
      if (storedCategories) setCategoriesList(JSON.parse(storedCategories));

      const storedCategoryMeta = localStorage.getItem("bikri_bazar_cms_category_meta");
      if (storedCategoryMeta) setCategoryMetaList(JSON.parse(storedCategoryMeta));

      const storedBrands = localStorage.getItem("bikri_bazar_cms_brands");
      if (storedBrands) setBrandsList(JSON.parse(storedBrands));
    } catch (e) {
      console.error(e);
    }

    loadFromBackend().finally(() => setIsLoaded(true));
  }, []);

  // Sync brand colors & RGB channels as CSS custom properties
  useEffect(() => {
    if (typeof document !== "undefined") {
      const primary = siteSettings.brandPrimaryColor || "#0C0D10";
      const accent = siteSettings.brandAccentColor || "#B58D3D";
      const accentBright = accent === "#B58D3D" ? "#D4AF37" : brightenForDarkBg(accent);
      const root = document.documentElement;
      root.style.setProperty("--brand-primary", primary);
      root.style.setProperty("--brand-accent", accent);
      root.style.setProperty("--brand-accent-bright", accentBright);
      root.style.setProperty("--brand-primary-rgb", hexToRgbChannels(primary, "12 13 16"));
      root.style.setProperty("--brand-accent-rgb", hexToRgbChannels(accent, "181 141 61"));
      root.style.setProperty("--brand-accent-bright-rgb", hexToRgbChannels(accentBright, "212 175 55"));
    }
  }, [siteSettings.brandPrimaryColor, siteSettings.brandAccentColor]);

  // Update Favicon dynamically
  useEffect(() => {
    if (siteSettings.faviconUrl && typeof document !== "undefined") {
      let link = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "shortcut icon";
        document.getElementsByTagName("head")[0].appendChild(link);
      }
      link.href = siteSettings.faviconUrl;
    }
  }, [siteSettings.faviconUrl]);

  const updateSiteSettings = async (newSettings) => {
    const updated = { ...siteSettings, ...newSettings };
    setSiteSettings(updated);
    try {
      localStorage.setItem("bikri_bazar_cms_settings", JSON.stringify(updated));
    } catch {}
    try {
      await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "settings", data: updated }),
      });
    } catch {}
  };

  const syncColorsFromLogo = async (logoUrl) => {
    if (!logoUrl) return null;
    const colors = await extractBrandColorsFromImage(logoUrl);
    await updateSiteSettings({
      logoUrl,
      brandPrimaryColor: colors.primary,
      brandAccentColor: colors.accent,
    });
    return colors;
  };

  const addHeroBanner = async (banner) => {
    const tempBanner = { ...banner, id: `banner-temp-${Date.now()}` };
    const updated = [...heroBanners, tempBanner];
    setHeroBanners(updated);
    try { localStorage.setItem("bikri_bazar_cms_banners", JSON.stringify(updated)); } catch {}
    try {
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "banner", data: banner }),
      });
      if (res.ok) loadFromBackend();
    } catch {}
  };

  const updateHeroBanner = async (id, updatedFields) => {
    const updated = heroBanners.map((b) => (b.id === id ? { ...b, ...updatedFields } : b));
    setHeroBanners(updated);
    try { localStorage.setItem("bikri_bazar_cms_banners", JSON.stringify(updated)); } catch {}
    try {
      await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "banner", data: { id, ...updatedFields } }),
      });
    } catch {}
  };

  const deleteHeroBanner = async (id) => {
    const updated = heroBanners.filter((b) => b.id !== id);
    setHeroBanners(updated);
    try { localStorage.setItem("bikri_bazar_cms_banners", JSON.stringify(updated)); } catch {}
    try {
      await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entity: "banner", action: "delete", data: { id } }),
      });
    } catch {}
  };

  const addCategory = async ({ nameEn, nameBn, image = "", icon = "ShoppingBag", color = "from-blue-600 to-indigo-500", count = "নতুন কালেকশন" }) => {
    const cleanName = String(nameEn || "").trim();
    if (!cleanName) return false;
    if (!categoriesList.includes(cleanName)) {
      const updatedList = [...categoriesList, cleanName];
      setCategoriesList(updatedList);
      try { localStorage.setItem("bikri_bazar_cms_categories", JSON.stringify(updatedList)); } catch {}
    }
    const newMeta = { id: cleanName, nameBn: nameBn || cleanName, image, icon, color, count };
    const updatedMeta = [...categoryMetaList.filter((c) => c.id !== cleanName), newMeta];
    setCategoryMetaList(updatedMeta);
    try { localStorage.setItem("bikri_bazar_cms_category_meta", JSON.stringify(updatedMeta)); } catch {}

    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, nameBn, image, icon, color, countLabel: count }),
      });
      if (res.ok) {
        await loadFromBackend();
        return true;
      }
    } catch {}
    return false;
  };

  const updateCategory = async (categoryKey, data) => {
    const existing = categoryMetaList.find((c) => c.id === categoryKey || c.dbId === categoryKey);
    const nextName = String(data.nameEn ?? data.name ?? existing?.id ?? categoryKey).trim();
    const nextNameBn = data.nameBn ?? existing?.nameBn ?? nextName;
    const nextImage = data.image !== undefined ? data.image : (existing?.image || "");
    const nextIcon = data.icon ?? existing?.icon ?? "ShoppingBag";
    const nextColor = data.color ?? existing?.color ?? "from-blue-600 to-indigo-500";
    const nextCount = data.count ?? data.countLabel ?? existing?.count ?? "নতুন কালেকশন";

    const updatedList = categoriesList.map((name) => (name === (existing?.id || categoryKey) ? nextName : name));
    if (!updatedList.includes(nextName)) updatedList.push(nextName);
    setCategoriesList(updatedList);

    const nextMetaItem = {
      ...(existing || {}),
      id: nextName,
      nameBn: nextNameBn,
      image: nextImage,
      icon: nextIcon,
      color: nextColor,
      count: nextCount,
    };
    const updatedMeta = categoryMetaList.some((c) => c.id === (existing?.id || categoryKey))
      ? categoryMetaList.map((c) => (c.id === (existing?.id || categoryKey) ? nextMetaItem : c))
      : [...categoryMetaList, nextMetaItem];
    setCategoryMetaList(updatedMeta);

    try {
      localStorage.setItem("bikri_bazar_cms_categories", JSON.stringify(updatedList));
      localStorage.setItem("bikri_bazar_cms_category_meta", JSON.stringify(updatedMeta));
      if (existing?.dbId || data.dbId) {
        await fetch("/api/categories", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: existing?.dbId || data.dbId,
            name: nextName,
            nameBn: nextNameBn,
            image: nextImage,
            icon: nextIcon,
            color: nextColor,
            countLabel: nextCount,
          }),
        });
      } else {
        await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: nextName,
            nameBn: nextNameBn,
            image: nextImage,
            icon: nextIcon,
            color: nextColor,
            countLabel: nextCount,
          }),
        });
      }
      await loadFromBackend();
      return true;
    } catch {}
    return false;
  };

  const deleteCategory = async (categoryId) => {
    if (categoryId === "All Products") return;
    const meta = categoryMetaList.find((c) => c.id === categoryId);
    const updatedList = categoriesList.filter((c) => c !== categoryId);
    const updatedMeta = categoryMetaList.filter((c) => c.id !== categoryId);
    setCategoriesList(updatedList);
    setCategoryMetaList(updatedMeta);
    try {
      localStorage.setItem("bikri_bazar_cms_categories", JSON.stringify(updatedList));
      localStorage.setItem("bikri_bazar_cms_category_meta", JSON.stringify(updatedMeta));
      if (meta?.dbId) await fetch(`/api/categories?id=${meta.dbId}`, { method: "DELETE" });
    } catch {}
  };

  const resetCMS = () => {
    setSiteSettings(defaultSiteSettings);
    setHeroBanners(defaultHeroBanners);
    setCategoriesList(defaultCategories);
    setCategoryMetaList(defaultCategoryMeta);
    setBrandsList(defaultBrands);
    try {
      localStorage.removeItem("bikri_bazar_cms_settings");
      localStorage.removeItem("bikri_bazar_cms_banners");
      localStorage.removeItem("bikri_bazar_cms_categories");
      localStorage.removeItem("bikri_bazar_cms_category_meta");
      localStorage.removeItem("bikri_bazar_cms_brands");
    } catch {}
  };

  return (
    <CMSContext.Provider
      value={{
        siteSettings,
        heroBanners,
        categoriesList,
        categoryMetaList,
        brandsList,
        homepageSections,
        cmsPages,
        faqsList,
        blogPosts,
        menus,
        refreshCMS: loadFromBackend,
        updateSiteSettings,
        syncColorsFromLogo,
        addHeroBanner,
        updateHeroBanner,
        deleteHeroBanner,
        addCategory,
        updateCategory,
        deleteCategory,
        resetCMS,
        isLoaded,
      }}
    >
      {children}
    </CMSContext.Provider>
  );
}

export function useCMS() {
  const context = useContext(CMSContext);
  if (!context) {
    return {
      siteSettings: defaultSiteSettings,
      heroBanners: defaultHeroBanners,
      categoriesList: defaultCategories,
      categoryMetaList: defaultCategoryMeta,
      brandsList: defaultBrands,
      homepageSections: [],
      cmsPages: [],
      faqsList: [],
      blogPosts: [],
      menus: [],
      refreshCMS: async () => false,
      updateSiteSettings: () => {},
      syncColorsFromLogo: async () => null,
      addHeroBanner: () => {},
      updateHeroBanner: () => {},
      deleteHeroBanner: () => {},
      addCategory: () => {},
      updateCategory: async () => false,
      deleteCategory: () => {},
      resetCMS: () => {},
      isLoaded: false,
    };
  }
  return context;
}
