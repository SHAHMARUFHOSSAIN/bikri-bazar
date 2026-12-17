"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Menu,
  X,
  Search,
  Truck,
  Phone,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  Flame,
  Clock,
  Layers,
  ArrowRight,
  Globe,
  Heart,
  User,
  Mic,
  TrendingUp,
  History,
  Trash2,
  LogIn,
  LogOut,
  UserPlus
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { useStore } from "../context/StoreContext";
import { initialProducts } from "../lib/data";
import { LUXURY_EASE } from "./MotionPrimitives";
import { getCategoryImage } from "../lib/utils";

function NavQueryTracker({ onCatChange }) {
  const searchParams = useSearchParams();
  const cat = searchParams.get("cat") || "";
  useEffect(() => {
    onCatChange(cat);
  }, [cat, onCatChange]);
  return null;
}

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [activeNavCat, setActiveNavCat] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState("");
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isVoiceListening, setIsVoiceListening] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const megaMenuRef = useRef(null);
  const accountMenuRef = useRef(null);
  const overlayInputRef = useRef(null);

  const { lang, setLang, toggleLang, t } = useLanguage();
  const { siteSettings, categoryMetaList, brandsList } = useCMS();
  const {
    cartCount,
    setIsCartOpen,
    wishlistCount,
    setIsWishlistOpen,
    isSearchOpen,
    setIsSearchOpen,
    searchHistory,
    addSearchHistory,
    clearSearchHistory,
    currency,
    switchCurrency,
    formatMoney,
    user,
    authUser,
    logoutCustomer
  } = useStore();

  const trendingSearches = lang === "bn"
    ? ["স্মার্টওয়াচ", "সুতি পাঞ্জাবি", "সুন্দরবনের মধু", "টিডব্লিউএস ইয়ারবাডস", "তাঁত শাড়ি", "পাওয়ার ব্যাংক"]
    : ["Smartwatch", "Cotton Panjabi", "Wild Honey", "TWS Earbuds", "Tant Saree", "Power Bank"];

  // Track scroll for subtle glass shadow elevation
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Auto-focus search overlay input & close on Escape
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => overlayInputRef.current?.focus(), 80);
    }
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsSearchOpen(false);
        setIsMegaMenuOpen(false);
        setIsAccountOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (megaMenuRef.current && !megaMenuRef.current.contains(e.target)) {
        setIsMegaMenuOpen(false);
      }
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setIsAccountOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Filter products for autocomplete search
  const filteredProducts = searchVal.trim()
    ? initialProducts
        .filter(
          (p) =>
            p.name.toLowerCase().includes(searchVal.toLowerCase()) ||
            (p.bengaliName && p.bengaliName.includes(searchVal)) ||
            p.category.toLowerCase().includes(searchVal.toLowerCase())
        )
        .slice(0, 6)
    : [];

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    const clean = searchVal.trim();
    if (!clean) return;
    addSearchHistory(clean);
    setIsSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(clean)}`);
  };

  const handleTermSelect = (term) => {
    setSearchVal(term);
    addSearchHistory(term);
    setIsSearchOpen(false);
    router.push(`/products?q=${encodeURIComponent(term)}`);
  };

  const handleVoiceSearch = () => {
    setIsVoiceListening(true);
    setTimeout(() => {
      setIsVoiceListening(false);
      setSearchVal(lang === "bn" ? "স্মার্টওয়াচ" : "Smartwatch");
    }, 1200);
  };

  const topAnnouncement = lang === "bn"
    ? (siteSettings.topBarTextBn || t("codBanner"))
    : (siteSettings.topBarTextEn || t("codBanner"));

  const brandTitle = lang === "bn"
    ? (siteSettings.siteNameBn || "বিক্রি বাজার")
    : (siteSettings.siteName || "BIKRI BAZAR");

  const brandTagline = lang === "bn"
    ? (siteSettings.taglineBn || "প্রিমিয়াম অনলাইন শপ")
    : (siteSettings.tagline || "Curated Lifestyle Marketplace");

  const brandPrimary = siteSettings.brandPrimaryColor || "#0C0D10";
  const brandAccent = siteSettings.brandAccentColor || "#B58D3D";

  return (
    <>
      <Suspense fallback={null}>
        <NavQueryTracker onCatChange={setActiveNavCat} />
      </Suspense>
      <header
        className={`sticky top-0 z-40 w-full max-w-full transition-all duration-300 border-b ${
          scrolled
            ? "glass-luxury border-[#E6E2D8] shadow-xs"
            : "bg-[#FAF9F6] border-[#E6E2D8]/80"
        }`}
      >
        {/* Dynamic Brand-Primary Top Utility Ribbon */}
        <div className="bg-brand-primary text-stone-200 text-xs py-1.5 px-3 sm:px-8 transition-colors duration-300">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <span className="flex items-center gap-1.5 text-brand-accentBright font-medium truncate">
                <Truck className="w-4 h-4 shrink-0" />
                <span className="truncate">{topAnnouncement}</span>
              </span>
              <span className="hidden md:inline-block text-white/25">|</span>
              <span className="hidden md:flex items-center gap-1.5 text-stone-200">
                <Sparkles className="w-3.5 h-3.5 text-brand-accentBright" />
                <span>
                  {t("couponNotice")}{" "}
                  <strong className="text-white border border-white/20 bg-white/10 px-1.5 py-0.5 rounded font-mono text-[11px]">
                    {siteSettings.couponCode || "BIKRI10"}
                  </strong>
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3.5 shrink-0">
              {/* Currency Switcher (shown sm+, also inside mobile menu drawer) */}
              <div className="hidden sm:flex items-center bg-black/25 rounded-full p-0.5 border border-white/15 text-[10px] font-semibold">
                <button
                  onClick={() => switchCurrency("BDT")}
                  className={`px-2 py-0.5 rounded-full transition-all ${
                    currency === "BDT" ? "bg-[#FAF9F6] text-brand-primary" : "text-stone-300 hover:text-white"
                  }`}
                  title="Bangladeshi Taka (৳)"
                >
                  ৳ BDT
                </button>
                <button
                  onClick={() => switchCurrency("USD")}
                  className={`px-2 py-0.5 rounded-full transition-all ${
                    currency === "USD" ? "bg-[#FAF9F6] text-brand-primary" : "text-stone-300 hover:text-white"
                  }`}
                  title="US Dollar ($)"
                >
                  $ USD
                </button>
              </div>

              {/* Language Selector */}
              <div className="flex items-center bg-black/25 rounded-full p-0.5 border border-white/15">
                <Globe className="w-3 h-3 text-brand-accentBright ml-1.5 mr-0.5" />
                <button
                  onClick={() => setLang("bn")}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                    lang === "bn" ? "bg-brand-accentBright text-brand-primary font-bold" : "text-stone-300 hover:text-white"
                  }`}
                  title="বাংলায় দেখুন"
                >
                  বাংলা
                </button>
                <button
                  onClick={() => setLang("en")}
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all ${
                    lang === "en" ? "bg-brand-accentBright text-brand-primary font-bold" : "text-stone-300 hover:text-white"
                  }`}
                  title="Switch to English"
                >
                  EN
                </button>
              </div>

              <a
                href={`tel:${siteSettings.hotline || "09612000777"}`}
                className="hidden lg:flex items-center gap-1 text-stone-200 hover:text-white transition-colors"
              >
                <Phone className="w-3 h-3 text-brand-accentBright" />
                <span>{siteSettings.hotline || "09612-000777"}</span>
              </a>

              <Link
                href="/track-order"
                className="hover:text-brand-accentBright transition-colors flex items-center gap-1 font-medium text-stone-100"
              >
                <Clock className="w-3 h-3 text-brand-accentBright" />
                <span className="hidden sm:inline">{t("trackOrder")}</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Main Header Container */}
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
          <div className="flex items-center justify-between gap-1.5 sm:gap-4 min-w-0">
            {/* Brand Mark Lockup (Follows Uploaded or Default Luxury Emblem) */}
            <Link href="/" className="flex items-center gap-1.5 sm:gap-3 group min-w-0 flex-1 lg:flex-initial">
              {siteSettings.logoUrl ? (
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  transition={{ type: "spring", stiffness: 360, damping: 24 }}
                  className="h-8 sm:h-11 px-1 sm:px-1.5 rounded-xl bg-white border border-[#E6E2D8] flex items-center justify-center shadow-2xs overflow-hidden shrink-0 max-w-[52px] sm:max-w-[140px]"
                >
                  <img
                    src={siteSettings.logoUrl}
                    alt={brandTitle}
                    className="h-6 sm:h-9 w-auto object-contain"
                  />
                </motion.div>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.05, rotate: -2 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: "spring", stiffness: 360, damping: 22 }}
                  style={{
                    backgroundColor: brandPrimary,
                    borderColor: brandPrimary,
                    boxShadow: `0 0 0 1px ${brandAccent}4D`,
                  }}
                  className="relative w-8 h-8 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xs border overflow-hidden shrink-0"
                >
                  {/* Custom Minimalist Luxury Bag + Monogram Mark */}
                  <svg
                    viewBox="0 0 36 36"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-5 h-5 sm:w-7 sm:h-7"
                    aria-hidden="true"
                  >
                    <path
                      d="M12.5 13V10.5C12.5 7.46243 14.9624 5 18 5C21.0376 5 23.5 7.46243 23.5 10.5V13"
                      stroke={brandAccent === "#B58D3D" ? "#D4AF37" : brandAccent}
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
                      stroke={brandAccent === "#B58D3D" ? "#D4AF37" : brandAccent}
                      strokeWidth="1.65"
                      strokeLinejoin="round"
                    />
                  </svg>
                </motion.div>
              )}

              {/* Subtle Vertical Divider */}
              <span
                style={{ backgroundColor: `${brandAccent}45` }}
                className="hidden sm:block w-[1px] h-7 transition-colors shrink-0"
              />

              {/* Brand Wordmark Matching the Logo */}
              <div className="flex flex-col justify-center min-w-0 overflow-hidden">
                <div className="flex items-baseline leading-[1.22] min-w-0">
                  {(() => {
                    const words = brandTitle.trim().split(/\s+/);
                    if (words.length >= 2) {
                      const lastWord = words.pop();
                      const firstPart = words.join(" ");
                      return (
                        <span className="font-editorial text-[13px] min-[380px]:text-[14.5px] sm:text-[23px] font-extrabold tracking-[-0.03em] sm:tracking-tight inline-flex items-baseline gap-1 sm:gap-1.5 whitespace-nowrap">
                          <span style={{ color: brandPrimary }} className="transition-colors">
                            {firstPart}
                          </span>
                          <span style={{ color: brandAccent }} className="transition-colors">
                            {lastWord}
                          </span>
                        </span>
                      );
                    }
                    return (
                    <span
                      style={{ color: brandPrimary }}
                      className="font-editorial text-[13px] min-[380px]:text-[14.5px] sm:text-[23px] font-extrabold tracking-[-0.03em] sm:tracking-tight transition-colors whitespace-nowrap"
                    >
                      {brandTitle}
                    </span>
                    );
                  })()}
                </div>

                <div className="hidden sm:flex items-center gap-1.5 mt-1">
                  <span style={{ backgroundColor: brandAccent }} className="w-2.5 h-[1.5px] rounded-full" />
                  <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6E6D68] leading-snug">
                    {brandTagline}
                  </span>
                </div>
              </div>
            </Link>

            {/* Editorial Center Navigation (Desktop) */}
            <nav className="hidden lg:flex items-center gap-1 text-[13px] font-semibold text-[#0C0D10]">
              {/* Mega Menu Trigger */}
              <div ref={megaMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsAccountOpen(false);
                    setIsMegaMenuOpen((prev) => !prev);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full transition-all ${
                    isMegaMenuOpen ||
                    (pathname === "/products" &&
                      activeNavCat &&
                      activeNavCat !== "Electronics & Gadgets" &&
                      activeNavCat !== "Men's Fashion")
                      ? "bg-brand-primary text-white"
                      : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{lang === "bn" ? "ক্যাটাগরি" : "Collections"}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMegaMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Animated Mega Menu Overlay */}
                <AnimatePresence>
                  {isMegaMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6, pointerEvents: "none", transition: { duration: 0.12 } }}
                      transition={{ duration: 0.25, ease: LUXURY_EASE }}
                      className="absolute top-full left-0 mt-3 w-[780px] bg-white rounded-3xl shadow-luxury-lg border border-[#E6E2D8] p-7 z-50 grid grid-cols-3 gap-7"
                    >
                      {/* Categories Column */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent border-b border-[#E6E2D8] pb-2">
                          {lang === "bn" ? "প্রধান ক্যাটাগরিসমূহ" : "Curated Categories"}
                        </h4>
                        <div className="space-y-1">
                          {categoryMetaList.map((cat) => (
                            <Link
                              key={cat.id}
                              href={`/products?cat=${encodeURIComponent(cat.id)}`}
                              onClick={() => setIsMegaMenuOpen(false)}
                              className={`flex items-center justify-between px-2.5 py-2 rounded-xl transition-colors group ${
                                pathname === "/products" && activeNavCat === cat.id
                                  ? "bg-[#F3F1EC] text-brand-primary font-bold"
                                  : "hover:bg-[#FAF9F6] text-[#0C0D10]"
                              }`}
                            >
                              <span className="flex items-center gap-2.5 min-w-0">
                                <img
                                  src={getCategoryImage(cat)}
                                  alt={lang === "bn" ? cat.nameBn : cat.id}
                                  className="w-8 h-8 rounded-lg object-cover bg-[#F3F1EC] border border-[#E6E2D8] shrink-0"
                                />
                                <span className="font-medium text-[13px] group-hover:translate-x-0.5 transition-transform truncate">
                                  {lang === "bn" ? cat.nameBn : cat.id}
                                </span>
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#C4BFB4] group-hover:text-brand-primary transition-colors shrink-0" />
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Top Brands Column */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent border-b border-[#E6E2D8] pb-2">
                          {lang === "bn" ? "অফিশিয়াল ব্র্যান্ডস" : "Partner Maisons"}
                        </h4>
                        <div className="grid grid-cols-2 gap-2">
                          {(brandsList || []).slice(0, 6).map((b, idx) => (
                            <Link
                              key={b.id || b.name || idx}
                              href={`/products?q=${encodeURIComponent(b.name)}`}
                              onClick={() => setIsMegaMenuOpen(false)}
                              className="p-2.5 rounded-xl bg-[#FAF9F6] hover:bg-brand-primary hover:text-white border border-[#E6E2D8] text-center font-semibold text-xs transition-all truncate"
                            >
                              {b.name}
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Promotional Editorial Card */}
                      <div className="bg-brand-primary rounded-2xl p-5 text-white flex flex-col justify-between relative overflow-hidden">
                        <div className="relative z-10">
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.15em] text-brand-accentBright">
                            <Flame className="w-3 h-3" />
                            <span>{lang === "bn" ? "বিশেষ অফার" : "Seasonal Drop"}</span>
                          </span>
                          <h5 className="font-serif-luxury text-2xl font-semibold mt-2 leading-tight">
                            {lang === "bn" ? "অতিরিক্ত ১০% বিশেষ ছাড়!" : "10% Privilege on Your Order"}
                          </h5>
                          <p className="text-[11px] text-stone-300 mt-2">
                            {lang === "bn" ? "কুপন কোড:" : "Code:"}{" "}
                            <span className="font-mono font-bold text-brand-accentBright">BIKRI10</span>
                          </p>
                        </div>

                        <Link
                          href="/products"
                          onClick={() => setIsMegaMenuOpen(false)}
                          className="mt-5 py-2.5 px-4 rounded-full bg-white text-brand-primary hover:bg-[#FAF9F6] font-semibold text-center text-xs flex items-center justify-center gap-1.5 transition-all"
                        >
                          <span>{t("exploreAll")}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Link
                href="/products"
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  setIsAccountOpen(false);
                }}
                className={`px-3.5 py-2 rounded-full transition-colors ${
                  pathname === "/products" && !activeNavCat
                    ? "bg-brand-primary text-white"
                    : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                }`}
              >
                {t("allProducts")}
              </Link>
              <Link
                href={`/products?cat=${encodeURIComponent("Electronics & Gadgets")}`}
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  setIsAccountOpen(false);
                }}
                className={`px-3.5 py-2 rounded-full transition-colors ${
                  pathname === "/products" && activeNavCat === "Electronics & Gadgets"
                    ? "bg-brand-primary text-white"
                    : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                }`}
              >
                {lang === "bn" ? "গ্যাজেট" : "Tech"}
              </Link>
              <Link
                href={`/products?cat=${encodeURIComponent("Men's Fashion")}`}
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  setIsAccountOpen(false);
                }}
                className={`px-3.5 py-2 rounded-full transition-colors ${
                  pathname === "/products" && activeNavCat === "Men's Fashion"
                    ? "bg-brand-primary text-white"
                    : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                }`}
              >
                {lang === "bn" ? "ফ্যাশন" : "Fashion"}
              </Link>
              <Link
                href="/about"
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  setIsAccountOpen(false);
                }}
                className={`px-3.5 py-2 rounded-full transition-colors ${
                  pathname === "/about"
                    ? "bg-brand-primary text-white"
                    : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                }`}
              >
                {t("aboutUs")}
              </Link>
              <Link
                href="/contact"
                onClick={() => {
                  setIsMegaMenuOpen(false);
                  setIsAccountOpen(false);
                }}
                className={`px-3.5 py-2 rounded-full transition-colors ${
                  pathname === "/contact"
                    ? "bg-brand-primary text-white"
                    : "hover:bg-[#F3F1EC] text-[#0C0D10]"
                }`}
              >
                {t("contactUs")}
              </Link>
            </nav>

            {/* Action Icons & Search Overlay Trigger */}
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              {/* Smart Search Pill Button */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="flex items-center gap-2 p-2 sm:px-4 sm:py-2 rounded-full bg-white border border-[#E6E2D8] hover:border-[#0C0D10]/40 hover:shadow-xs text-[#6E6D68] hover:text-[#0C0D10] transition-all text-[13px]"
                aria-label="Open Search"
              >
                <Search className="w-4 h-4 text-[#0C0D10]" />
                <span className="hidden xl:inline font-medium">
                  {lang === "bn" ? "খুঁজুন..." : "Search..."}
                </span>
                <kbd className="hidden xl:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-[#FAF9F6] border border-[#E6E2D8] rounded text-[#6E6D68]">
                  ⌘K
                </kbd>
              </button>

              {/* Wishlist Drawer Trigger (sm+ top bar; <sm uses MobileBottomNav) */}
              <motion.button
                whileTap={{ scale: 0.94 }}
                onClick={() => setIsWishlistOpen(true)}
                className="hidden sm:flex relative p-2.5 rounded-full bg-white border border-[#E6E2D8] hover:border-[#0C0D10]/40 text-[#0C0D10] transition-all"
                title={lang === "bn" ? "পছন্দের তালিকা" : "Wishlist"}
                aria-label="Open Wishlist"
              >
                <Heart className="w-4 h-4" />
                {wishlistCount > 0 && (
                  <motion.span
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    style={{ backgroundColor: brandAccent }}
                    className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-white font-bold text-[9px] flex items-center justify-center"
                  >
                    {wishlistCount}
                  </motion.span>
                )}
              </motion.button>

              {/* User Account Dropdown */}
              <div ref={accountMenuRef} className="relative">
                <button
                  onClick={() => setIsAccountOpen(!isAccountOpen)}
                  className="hidden sm:flex items-center gap-1.5 p-2.5 rounded-full bg-white border border-[#E6E2D8] hover:border-[#0C0D10]/40 text-[#0C0D10] transition-all"
                  title="Account Menu"
                  aria-label="Account Menu"
                >
                  <User className="w-4 h-4" />
                </button>

                <AnimatePresence>
                  {isAccountOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.2, ease: LUXURY_EASE }}
                      className="absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-premium-lg border border-[#E6E2D8] p-2 z-50 text-[13px]"
                    >
                      {authUser ? (
                        <>
                          <div className="p-2.5 border-b border-[#E6E2D8] mb-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-bold text-[#0C0D10] truncate">{user.name || authUser.name}</p>
                              {authUser.userType !== "CUSTOMER" && (
                                <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-bold uppercase shrink-0">
                                  {authUser.roleName || "Admin"}
                                </span>
                              )}
                            </div>
                            <p className="text-[10px] text-[#6E6D68] truncate mt-0.5">
                              {user.phone || user.email || authUser.email}
                            </p>
                          </div>

                          <Link
                            href="/account"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] text-[#0C0D10] font-medium transition-colors"
                          >
                            <User className="w-3.5 h-3.5 text-[#6E6D68]" />
                            <span>{lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}</span>
                          </Link>

                          <Link
                            href="/account?tab=orders"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] text-[#0C0D10] font-medium transition-colors"
                          >
                            <ShoppingBag className="w-3.5 h-3.5 text-[#6E6D68]" />
                            <span>{lang === "bn" ? "অর্ডার হিস্টোরি" : "Order History"}</span>
                          </Link>

                          <Link
                            href="/track-order"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] text-[#0C0D10] font-medium transition-colors"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#6E6D68]" />
                            <span>{t("trackOrder")}</span>
                          </Link>

                          {authUser.userType && authUser.userType !== "CUSTOMER" && (
                            <div className="pt-1.5 mt-1.5 border-t border-[#E6E2D8]">
                              <Link
                                href="/admin"
                                onClick={() => setIsAccountOpen(false)}
                                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0C0D10] text-white font-semibold hover:bg-[#1C1D22] transition-colors"
                              >
                                <ShieldCheck className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>{t("adminPortal")}</span>
                              </Link>
                            </div>
                          )}

                          <div className="pt-1.5 mt-1.5 border-t border-[#E6E2D8]">
                            <button
                              type="button"
                              onClick={async () => {
                                await logoutCustomer();
                                setIsAccountOpen(false);
                              }}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 font-semibold transition-colors"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                              <span>{lang === "bn" ? "সাইন আউট" : "Sign Out"}</span>
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="p-2.5 border-b border-[#E6E2D8] mb-1.5">
                            <p className="font-bold text-[#0C0D10]">
                              {lang === "bn" ? "স্বাগতম!" : "Welcome Guest"}
                            </p>
                            <p className="text-[10px] text-[#6E6D68]">
                              {lang === "bn" ? "দ্রুত চেকআউট ও অর্ডার ট্র্যাক করতে সাইন ইন করুন" : "Sign in or create an account"}
                            </p>
                          </div>

                          <Link
                            href="/account?mode=login"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-brand-primary text-white font-semibold hover:opacity-95 transition-opacity mb-1.5"
                          >
                            <LogIn className="w-3.5 h-3.5 text-brand-accentBright" />
                            <span>{lang === "bn" ? "সাইন ইন করুন" : "Sign In"}</span>
                          </Link>

                          <Link
                            href="/account?mode=register"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] hover:border-brand-primary text-[#0C0D10] font-semibold transition-colors mb-1"
                          >
                            <UserPlus className="w-3.5 h-3.5 text-brand-accent" />
                            <span>{lang === "bn" ? "নতুন অ্যাকাউন্ট (Sign Up)" : "Create Account (Sign Up)"}</span>
                          </Link>

                          <Link
                            href="/track-order"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-[#FAF9F6] text-[#0C0D10] font-medium transition-colors"
                          >
                            <Clock className="w-3.5 h-3.5 text-[#6E6D68]" />
                            <span>{t("trackOrder")}</span>
                          </Link>
                        </>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Shopping Bag Pill Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setIsCartOpen(true)}
                style={{ backgroundColor: brandPrimary }}
                className="btn-sheen relative flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-full hover:opacity-95 text-white font-semibold text-[13px] shadow-xs transition-all shrink-0"
                aria-label="Open Shopping Bag"
              >
                <ShoppingBag
                  style={{ color: brandAccent === "#B58D3D" ? "#D4AF37" : brandAccent }}
                  className="w-4 h-4"
                />
                <span className="hidden sm:inline">{t("cart")}</span>
                {cartCount > 0 && (
                  <span className="bg-[#FAF9F6] text-[#0C0D10] font-bold text-[10px] px-1.5 py-0.5 rounded-full leading-none">
                    {cartCount}
                  </span>
                )}
              </motion.button>

              {/* Mobile Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-full bg-white border border-[#E6E2D8] text-[#0C0D10] hover:bg-[#F3F1EC] transition-colors shrink-0 flex items-center justify-center"
                aria-label="Toggle Menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: LUXURY_EASE }}
              className="lg:hidden bg-white border-t border-[#E6E2D8] px-5 py-5 space-y-4 shadow-luxury max-h-[82vh] overflow-y-auto"
            >
              {/* Currency & Language Controls */}
              <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8]">
                <div className="flex items-center justify-between text-xs font-semibold text-[#0C0D10]">
                  <span>{lang === "bn" ? "মুদ্রা:" : "Currency:"}</span>
                  <button
                    onClick={() => switchCurrency(currency === "BDT" ? "USD" : "BDT")}
                    className="px-2.5 py-1 rounded-full bg-brand-primary text-white font-bold text-[10px]"
                  >
                    {currency === "BDT" ? "৳ BDT" : "$ USD"}
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs font-semibold text-[#0C0D10]">
                  <span>{lang === "bn" ? "ভাষা:" : "Language:"}</span>
                  <button
                    onClick={toggleLang}
                    className="px-2.5 py-1 rounded-full bg-brand-accent text-white font-bold text-[10px]"
                  >
                    {lang === "bn" ? "বাংলা" : "English"}
                  </button>
                </div>
              </div>

              {/* Popular Categories */}
              <div>
                <div className="font-bold text-[10px] uppercase tracking-[0.18em] text-brand-accent mb-2">
                  {t("popularCategories")}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {categoryMetaList.map((c) => (
                    <Link
                      key={c.id}
                      href={`/products?cat=${encodeURIComponent(c.id)}`}
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] hover:border-brand-primary text-xs font-semibold text-[#0C0D10] transition-colors flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <img
                          src={getCategoryImage(c)}
                          alt={lang === "bn" ? c.nameBn : c.id}
                          className="w-6 h-6 rounded-md object-cover bg-[#F3F1EC] shrink-0"
                        />
                        <span className="line-clamp-1">{lang === "bn" ? c.nameBn : c.id}</span>
                      </span>
                      <ArrowRight className="w-3 h-3 text-[#6E6D68] shrink-0" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6E2D8] flex flex-col gap-1.5">
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs font-semibold text-[#0C0D10] hover:text-brand-primary"
                >
                  <span>{t("exploreAll")}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs font-semibold text-[#0C0D10] hover:text-brand-primary"
                >
                  <span>{lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}</span>
                  <User className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs font-semibold text-[#0C0D10] hover:text-brand-primary"
                >
                  <span>{t("trackOrder")}</span>
                  <Clock className="w-3.5 h-3.5 text-brand-accent" />
                </Link>
                <Link
                  href="/about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs font-semibold text-[#0C0D10] hover:text-brand-primary"
                >
                  <span>{t("aboutUs")}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6E6D68]" />
                </Link>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between py-2.5 text-xs font-semibold text-[#0C0D10] hover:text-brand-primary"
                >
                  <span>{t("contactUs")}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#6E6D68]" />
                </Link>
                {authUser ? (
                  <div className="pt-2 space-y-2">
                    {authUser.userType && authUser.userType !== "CUSTOMER" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-center gap-2 py-3 rounded-full bg-[#0C0D10] hover:bg-[#1C1D22] text-white text-xs font-semibold transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4 text-brand-accentBright" />
                        <span>{t("adminPortal")}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        await logoutCustomer();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>{lang === "bn" ? "সাইন আউট" : "Sign Out"}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <Link
                      href="/account?mode=login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-full bg-brand-primary text-white text-xs font-semibold"
                    >
                      <LogIn className="w-3.5 h-3.5 text-brand-accentBright" />
                      <span>{lang === "bn" ? "সাইন ইন" : "Sign In"}</span>
                    </Link>
                    <Link
                      href="/account?mode=register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#E6E2D8] bg-[#FAF9F6] text-[#0C0D10] text-xs font-semibold"
                    >
                      <UserPlus className="w-3.5 h-3.5 text-brand-accent" />
                      <span>{lang === "bn" ? "সাইন আপ" : "Sign Up"}</span>
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ======================================================== */}
      {/* FULLSCREEN LUXURY SEARCH OVERLAY (Apple / Nike style)    */}
      {/* ======================================================== */}
      <AnimatePresence>
        {isSearchOpen && (
          <div
            className="fixed inset-0 z-50 flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Search Overlay"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsSearchOpen(false)}
              className="fixed inset-0 bg-[#0C0D10]/60 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35, ease: LUXURY_EASE }}
              className="relative z-10 bg-[#FAF9F6] border-b border-[#E6E2D8] shadow-luxury-lg w-full"
            >
              <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
                {/* Search Input Row */}
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <Search className="w-5 h-5 text-[#6E6D68] absolute left-4" />
                  <input
                    ref={overlayInputRef}
                    type="text"
                    value={searchVal}
                    onChange={(e) => setSearchVal(e.target.value)}
                    placeholder={
                      lang === "bn"
                        ? "প্রোডাক্টের নাম, ক্যাটাগরি বা ব্র্যান্ড লিখুন..."
                        : "Search watches, handloom fashion, organic staples..."
                    }
                    className="premium-input w-full pl-12 pr-36 py-3.5 sm:py-4 rounded-full text-[15px] sm:text-base font-medium text-[#0C0D10] transition-colors"
                  />

                  <div className="absolute right-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleVoiceSearch}
                      className={`p-2 rounded-full transition-all ${
                        isVoiceListening
                          ? "bg-rose-600 text-white animate-pulse"
                          : "text-[#6E6D68] hover:text-brand-primary hover:bg-[#F3F1EC]"
                      }`}
                      title={lang === "bn" ? "ভয়েস সার্চ" : "Voice Search"}
                    >
                      <Mic className="w-4 h-4" />
                    </button>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white text-xs font-semibold transition-colors"
                    >
                      {t("searchBtn")}
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsSearchOpen(false)}
                      className="p-2 rounded-full text-[#6E6D68] hover:text-brand-primary hover:bg-[#F3F1EC]"
                      aria-label="Close Search"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </form>

                {/* Instant Matching Products */}
                {filteredProducts.length > 0 && (
                  <div className="space-y-3">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent block">
                      {lang === "bn" ? "তাৎক্ষণিক ফলাফল" : "Instant Matches"}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[300px] overflow-y-auto">
                      {filteredProducts.map((p) => (
                        <Link
                          key={p.id}
                          href={`/products/${p.id}`}
                          onClick={() => {
                            addSearchHistory(p.name);
                            setIsSearchOpen(false);
                          }}
                          className="flex items-center gap-3 p-2.5 rounded-2xl bg-white border border-[#E6E2D8] hover:border-brand-primary transition-all group"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            className="w-12 h-14 object-cover rounded-xl bg-[#F3F1EC] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] text-[#6E6D68] block">{p.category}</span>
                            <h5 className="text-xs font-semibold text-[#0C0D10] group-hover:text-brand-primary truncate group-hover:underline">
                              {lang === "bn" ? (p.bengaliName || p.name) : p.name}
                            </h5>
                            <span className="text-xs font-bold text-brand-primary">
                              {formatMoney(p.price)}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#C4BFB4] group-hover:text-brand-primary shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Search History & Trending */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                  {/* Recent History */}
                  {searchHistory.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#6E6D68] flex items-center gap-1.5">
                          <History className="w-3.5 h-3.5" />
                          <span>{lang === "bn" ? "সাম্প্রতিক সার্চ" : "Recent Searches"}</span>
                        </span>
                        <button
                          onClick={clearSearchHistory}
                          className="text-[10px] text-[#6E6D68] hover:text-rose-600 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>{lang === "bn" ? "মুছুন" : "Clear"}</span>
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {searchHistory.map((term, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleTermSelect(term)}
                            className="px-3.5 py-1.5 rounded-full bg-white border border-[#E6E2D8] hover:border-brand-primary text-xs font-medium text-[#0C0D10] transition-colors"
                          >
                            {term}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trending Searches */}
                  <div className="space-y-2.5">
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-accent flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span>{lang === "bn" ? "জনপ্রিয় সার্চসমূহ" : "Trending Now"}</span>
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {trendingSearches.map((term, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleTermSelect(term)}
                          className="px-3.5 py-1.5 rounded-full bg-[#F3F1EC] hover:bg-brand-primary hover:text-white text-xs font-medium text-[#0C0D10] transition-colors"
                        >
                          {term}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
