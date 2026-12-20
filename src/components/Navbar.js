"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  Phone,
  Mail,
  MapPin,
  ChevronDown,
  ChevronRight,
  Globe,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  Package,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { useCMS } from "../context/CMSContext";
import { initialProducts } from "../lib/data";
import BrandLogo from "./BrandLogo";

export default function Navbar({ onSearchChange, onSelectCategory } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    cartCount,
    setIsCartOpen,
    wishlistCount,
    setIsWishlistOpen,
    user,
    formatMoney,
    currency,
    switchCurrency,
    searchHistory,
    addSearchHistory,
  } = useStore();
  const { lang, setLang, switchLang, t } = useLanguage();
  const handleToggleLang = () => (switchLang || setLang)?.(lang === "bn" ? "en" : "bn");
  const { siteSettings, categoryMetaList, menus } = useCMS();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [catalogProducts, setCatalogProducts] = useState(initialProducts);
  const megaTimeoutRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.products) && data.products.length > 0) {
          setCatalogProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 60);
    }
  }, [searchOpen]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMegaMenuOpen(false);
  }, [pathname]);

  const brandTitle =
    lang === "bn"
      ? siteSettings.siteNameBn || "বিক্রি বাজার"
      : siteSettings.siteName || "BIKRI BAZAR";

  const hotlineDisplay = siteSettings.hotline || "09612-000777";
  const emailDisplay = siteSettings.email || "support@bikribazar.com";
  const addressDisplay =
    lang === "bn"
      ? siteSettings.address || "ধানমন্ডি ২৭, ঢাকা - ১২০৯"
      : siteSettings.addressEn || "Dhanmondi 27, Dhaka - 1209, Bangladesh";
  const topBarAnnouncement =
    lang === "bn"
      ? siteSettings.topBarTextBn ||
        `৳${siteSettings.freeDeliveryThreshold || 1500}+ অর্ডারে ফ্রি ডেলিভারি ও সারা দেশে ক্যাশ অন ডেলিভারি!`
      : siteSettings.topBarTextEn ||
        `FREE SHIPPING FOR ORDERS ABOVE ৳${siteSettings.freeDeliveryThreshold || 1500}.`;

  const categories = categoryMetaList && categoryMetaList.length > 0 ? categoryMetaList : [];

  const handleCategoryClick = (catName) => {
    setMegaMenuOpen(false);
    setMobileMenuOpen(false);
    if (onSelectCategory && pathname === "/") {
      onSelectCategory(catName);
      const el = document.getElementById("catalog-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(catName === "All Products" ? "/products" : `/products?cat=${encodeURIComponent(catName)}`);
    }
  };

  const handleSearchSubmit = (e) => {
    e?.preventDefault?.();
    const q = searchTerm.trim();
    if (!q) return;
    addSearchHistory?.(q);
    if (onSearchChange && pathname === "/") {
      onSearchChange(q);
      setSearchOpen(false);
      const el = document.getElementById("catalog-section");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    } else {
      setSearchOpen(false);
      router.push(`/products?q=${encodeURIComponent(q)}`);
    }
  };

  const liveSearchMatches = searchTerm.trim().length >= 1
    ? catalogProducts
        .filter((p) => {
          const q = searchTerm.toLowerCase();
          return (
            (p.name || "").toLowerCase().includes(q) ||
            (p.bengaliName || "").toLowerCase().includes(q) ||
            (p.category || "").toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : [];

  const hotKeywords = lang === "bn"
    ? ["স্মার্টওয়াচ", "পাঞ্জাবি", "মধু", "হেডলাইট", "ইয়ারবাডস"]
    : ["Smartwatch", "Panjabi", "Honey", "Headlight", "Earbuds"];

  const featuredProductsForMenu = catalogProducts.slice(0, 3);

  return (
    <>
      <header
        className={`w-full sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-b border-[#e7e8eb] shadow-[0_8px_24px_-16px_rgba(0,0,0,0.12)]"
            : "bg-white border-b border-[#e7e8eb]"
        }`}
      >
        {/* Top Announcement & Utility Bar (Miona / Coolmate Style) */}
        <div className="hidden md:block bg-white border-b border-[#e8e8e8] text-[#1a1a1a] text-[12px]">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 h-9 flex items-center justify-between gap-4">
            {/* Left Contact */}
            <div className="flex items-center gap-5 min-w-0">
              <a
                href={`tel:${hotlineDisplay}`}
                className="flex items-center gap-1.5 text-[#1a1a1a] hover:text-[#fb5300] transition-colors font-medium whitespace-nowrap"
              >
                <Phone className="w-3.5 h-3.5 text-black" />
                <span>{hotlineDisplay}</span>
              </a>
              <a
                href={`mailto:${emailDisplay}`}
                className="hidden xl:flex items-center gap-1.5 text-[#1a1a1a] hover:text-[#fb5300] transition-colors font-medium whitespace-nowrap"
              >
                <Mail className="w-3.5 h-3.5 text-black" />
                <span>{emailDisplay}</span>
              </a>
            </div>

            {/* Center Announcement */}
            <div className="text-center truncate px-2 tracking-wide">
              <span className="font-bold uppercase text-[#1a1a1a]">{topBarAnnouncement}</span>{" "}
              <Link
                href="/products"
                className="font-bold uppercase underline decoration-[#fb5300] underline-offset-2 text-[#1a1a1a] hover:text-[#fb5300] ml-1.5 transition-colors"
              >
                {lang === "bn" ? "শপ নাউ!" : "SHOP NOW !"}
              </Link>
            </div>

            {/* Right Location + Language + Currency */}
            <div className="flex items-center gap-4 shrink-0">
              <span className="hidden xl:flex items-center gap-1.5 text-[#3f4045] truncate max-w-[220px]">
                <MapPin className="w-3.5 h-3.5 text-black shrink-0" />
                <span className="truncate">{addressDisplay}</span>
              </span>

              <div className="h-3.5 w-[1px] bg-[#e0e0e0] hidden xl:block" />

              <button
                type="button"
                onClick={handleToggleLang}
                className="flex items-center gap-1 font-semibold uppercase tracking-wider text-[11px] text-[#1a1a1a] hover:text-[#fb5300] transition-colors"
                title="Switch Language"
              >
                <Globe className="w-3.5 h-3.5" />
                <span>{lang === "bn" ? "বাংলা" : "English"}</span>
              </button>

              <button
                type="button"
                onClick={() => switchCurrency(currency === "BDT" ? "USD" : "BDT")}
                className="font-semibold uppercase tracking-wider text-[11px] text-[#1a1a1a] hover:text-[#fb5300] transition-colors border-l border-[#e0e0e0] pl-3"
                title="Switch Currency"
              >
                {currency}
              </button>
            </div>
          </div>
        </div>

        {/* Desktop Main Navigation Header (Left Links • Centered Logo • Right Icon+Text Actions) */}
        <div className="hidden lg:block max-w-[1440px] mx-auto px-4 lg:px-8">
          <div className="h-[74px] flex items-center justify-between gap-4">
            {/* Left: Main Horizontal Navigation */}
            <nav className="flex-1 flex items-center gap-6 xl:gap-7 text-[14px] font-medium text-[#222222]">
              <Link
                href="/"
                className={`py-2 transition-colors whitespace-nowrap hover:text-[#fb5300] ${
                  pathname === "/" ? "text-[#fb5300] font-semibold" : "text-[#222222]"
                }`}
              >
                {lang === "bn" ? "হোম" : "Home"}
              </Link>

              <div
                className="relative"
                onMouseEnter={() => {
                  if (megaTimeoutRef.current) clearTimeout(megaTimeoutRef.current);
                  setMegaMenuOpen(true);
                }}
                onMouseLeave={() => {
                  megaTimeoutRef.current = setTimeout(() => setMegaMenuOpen(false), 160);
                }}
              >
                <button
                  type="button"
                  onClick={() => setMegaMenuOpen((v) => !v)}
                  className={`py-2 flex items-center gap-1 transition-colors whitespace-nowrap hover:text-[#fb5300] ${
                    megaMenuOpen ? "text-[#fb5300]" : "text-[#222222]"
                  }`}
                >
                  <span>{lang === "bn" ? "কালেকশন" : "Collections"}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>
              </div>

              <Link
                href="/products"
                className={`py-2 transition-colors whitespace-nowrap hover:text-[#fb5300] ${
                  pathname?.startsWith("/products") ? "text-[#fb5300] font-semibold" : "text-[#222222]"
                }`}
              >
                {lang === "bn" ? "সব পণ্য" : "Products"}
              </Link>

              <Link
                href="/track-order"
                className={`py-2 transition-colors whitespace-nowrap hover:text-[#fb5300] ${
                  pathname === "/track-order" ? "text-[#fb5300] font-semibold" : "text-[#222222]"
                }`}
              >
                {lang === "bn" ? "অর্ডার ট্র্যাক" : "Track Order"}
              </Link>

              <Link
                href="/contact"
                className={`py-2 transition-colors whitespace-nowrap hover:text-[#fb5300] ${
                  pathname === "/contact" ? "text-[#fb5300] font-semibold" : "text-[#222222]"
                }`}
              >
                {lang === "bn" ? "যোগাযোগ" : "Contact"}
              </Link>
            </nav>

            {/* Center: Crisp Editorial Brand Logo */}
            <div className="shrink-0 flex items-center justify-center px-4">
              <Link href="/" className="flex items-center">
                <BrandLogo
                  lang={lang}
                  siteName={siteSettings.siteName}
                  siteNameBn={siteSettings.siteNameBn}
                  tagline={siteSettings.tagline}
                  logoUrl={siteSettings.logoUrl}
                  variant="desktop"
                />
              </Link>
            </div>

            {/* Right: Icon + Text Action Group */}
            <div className="flex-1 flex items-center justify-end gap-5 xl:gap-6 text-[13px] font-medium text-[#222222]">
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                className="flex items-center gap-2 hover:text-[#fb5300] transition-colors group"
                aria-label="Search"
              >
                <Search className="w-[18px] h-[18px] text-black group-hover:text-[#fb5300] transition-colors" />
                <span className="hidden xl:inline">{lang === "bn" ? "খুঁজুন" : "Search"}</span>
              </button>

              <Link
                href="/account"
                className="flex items-center gap-2 hover:text-[#fb5300] transition-colors group"
                aria-label="Account"
              >
                <User className="w-[18px] h-[18px] text-black group-hover:text-[#fb5300] transition-colors" />
                <span className="hidden xl:inline">
                  {user?.isLoggedIn
                    ? (user.nameEn || user.name || "").split(" ")[0]
                    : lang === "bn"
                    ? "অ্যাকাউন্ট"
                    : "Account"}
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setIsWishlistOpen(true)}
                className="flex items-center gap-2 hover:text-[#fb5300] transition-colors group"
                aria-label="Wishlist"
              >
                <span className="relative inline-flex">
                  <Heart className="w-[18px] h-[18px] text-black group-hover:text-[#fb5300] transition-colors" />
                  <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center">
                    {wishlistCount || 0}
                  </span>
                </span>
                <span className="hidden xl:inline">{lang === "bn" ? "পছন্দ" : "Wishlist"}</span>
              </button>

              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="flex items-center gap-2 hover:text-[#fb5300] transition-colors group"
                aria-label="Cart"
              >
                <span className="relative inline-flex">
                  <ShoppingBag className="w-[18px] h-[18px] text-black group-hover:text-[#fb5300] transition-colors" />
                  <span className="absolute -top-2 -right-2 min-w-[17px] h-[17px] px-1 rounded-full bg-[#fb5300] text-white text-[10px] font-bold flex items-center justify-center">
                    {cartCount || 0}
                  </span>
                </span>
                <span className="hidden xl:inline">{lang === "bn" ? "ব্যাগ" : "Cart"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Header (< lg) — Guaranteed visible bordered Hamburger + Search + Centered Logo + Cart */}
        <div className="lg:hidden bg-white px-3 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="w-9 h-9 border border-[#e7e8eb] bg-white text-black flex items-center justify-center shrink-0 hover:border-black transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search"
              className="w-9 h-9 text-black flex items-center justify-center shrink-0 hover:text-[#fb5300] transition-colors"
            >
              <Search className="w-[18px] h-[18px]" />
            </button>
          </div>

          <Link
            href="/"
            className="min-w-0 flex-1 flex items-center justify-center px-1 text-center"
          >
            <BrandLogo
              lang={lang}
              siteName={siteSettings.siteName}
              siteNameBn={siteSettings.siteNameBn}
              tagline={siteSettings.tagline}
              logoUrl={siteSettings.logoUrl}
              variant="mobile"
            />
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleLang}
              className="px-2 h-8 border border-[#e7e8eb] text-[10px] font-bold uppercase text-[#222] hover:border-black transition-colors shrink-0"
            >
              {lang === "bn" ? "EN" : "বাং"}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative w-9 h-9 flex items-center justify-center text-black shrink-0"
            >
              <ShoppingBag className="w-[19px] h-[19px]" />
              <span className="absolute top-0.5 right-0 min-w-[16px] h-[16px] px-1 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
                {cartCount || 0}
              </span>
            </button>
          </div>
        </div>

        {/* Full-Width Desktop Mega Menu Dropdown */}
        <AnimatePresence>
          {megaMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              onMouseEnter={() => {
                if (megaTimeoutRef.current) clearTimeout(megaTimeoutRef.current);
              }}
              onMouseLeave={() => {
                megaTimeoutRef.current = setTimeout(() => setMegaMenuOpen(false), 160);
              }}
              className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-[#e7e8eb] shadow-xl z-40"
            >
              <div className="max-w-[1440px] mx-auto px-8 py-8 grid grid-cols-12 gap-8">
                <div className="col-span-5 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#fb5300]">
                    {lang === "bn" ? "সব ক্যাটাগরি ব্রাউজ করুন" : "BROWSE COLLECTIONS"}
                  </p>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleCategoryClick("All Products")}
                      className="text-left text-[13px] font-semibold text-black hover:text-[#fb5300] transition-colors flex items-center justify-between py-1 border-b border-[#f2f2f2]"
                    >
                      <span>{lang === "bn" ? "সব পণ্য দেখুন" : "All Products"}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    {categories.slice(0, 9).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleCategoryClick(cat.id)}
                        className="text-left text-[13px] text-[#3f4045] hover:text-[#fb5300] transition-colors flex items-center justify-between py-1 border-b border-[#f2f2f2]"
                      >
                        <span className="truncate">{lang === "bn" ? cat.nameBn || cat.id : cat.id}</span>
                        <ChevronRight className="w-3 h-3 opacity-50" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-7 border-l border-[#e7e8eb] pl-8">
                  <div className="flex items-center justify-between mb-3">
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#222222]">
                      {lang === "bn" ? "ফিচার্ড প্রোডাক্টস" : "FEATURED PRODUCTS"}
                    </p>
                    <Link
                      href="/products"
                      className="text-[12px] font-semibold text-[#fb5300] hover:underline flex items-center gap-1"
                    >
                      <span>{lang === "bn" ? "সব দেখুন" : "View All"}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    {featuredProductsForMenu.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.id}`}
                        className="group block bg-[#f7f7f7] p-2 hover:border-[#222222] border border-transparent transition-all"
                      >
                        <div className="aspect-[3/4] bg-[#eeeeee] overflow-hidden mb-2">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>
                        <p className="text-[12px] font-medium text-black group-hover:text-[#fb5300] line-clamp-1">
                          {lang === "bn" ? item.bengaliName || item.name : item.name}
                        </p>
                        <p className="text-[12px] font-bold text-[#232630] mt-0.5">
                          {formatMoney ? formatMoney(item.price) : `৳${item.price}`}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search Canvas Overlay (Miona nov-search__canvas Style) */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-full bg-white border-b border-[#e7e8eb] shadow-2xl z-40"
            >
              <div className="max-w-5xl mx-auto px-4 sm:px-8 py-6 space-y-5">
                <form onSubmit={handleSearchSubmit} className="relative flex items-center">
                  <input
                    ref={searchInputRef}
                    type="search"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      onSearchChange?.(e.target.value);
                    }}
                    placeholder={
                      lang === "bn"
                        ? "আপনার পছন্দের পণ্যের নাম লিখুন (যেমন: স্মার্টওয়াচ, হেডলাইট, পাঞ্জাবি)..."
                        : "Enter your keywords (e.g. Smartwatch, Jacket, Honey)..."
                    }
                    className="w-full bg-[#f5f5f5] border border-[#e0e0e0] focus:border-black focus:bg-white px-4 py-3.5 pr-24 text-sm text-[#222] outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="absolute right-10 bg-black hover:bg-[#fb5300] text-white px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors"
                  >
                    {lang === "bn" ? "খুঁজুন" : "Search"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="absolute right-2 p-1.5 text-[#3f4045] hover:text-black"
                    aria-label="Close Search"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </form>

                {/* Hot Searches */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#222222]">
                    {lang === "bn" ? "জনপ্রিয় সার্চ:" : "Hot Searches :"}
                  </span>
                  {hotKeywords.map((kw) => (
                    <button
                      key={kw}
                      type="button"
                      onClick={() => {
                        setSearchTerm(kw);
                        router.push(`/products?q=${encodeURIComponent(kw)}`);
                        setSearchOpen(false);
                      }}
                      className="px-3 py-1 bg-[#f2f2f2] hover:bg-[#fb5300] hover:text-white text-[#222222] font-medium transition-colors"
                    >
                      {kw}
                    </button>
                  ))}
                </div>

                {/* Live Predictive Results */}
                {liveSearchMatches.length > 0 && (
                  <div className="border-t border-[#e7e8eb] pt-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {liveSearchMatches.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/products/${prod.id}`}
                          onClick={() => setSearchOpen(false)}
                          className="group block border border-[#eaeaea] hover:border-black p-2 bg-white transition-colors"
                        >
                          <div className="aspect-[3/4] bg-[#f5f5f5] overflow-hidden mb-2">
                            <img
                              src={prod.image}
                              alt={prod.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                          <p className="text-xs font-medium text-black line-clamp-1 group-hover:text-[#fb5300]">
                            {lang === "bn" ? prod.bengaliName || prod.name : prod.name}
                          </p>
                          <p className="text-xs font-bold text-[#232630] mt-0.5">
                            {formatMoney ? formatMoney(prod.price) : `৳${prod.price}`}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[86%] max-w-[340px] h-full bg-white text-[#222222] flex flex-col z-10 overflow-y-auto"
            >
              {/* Drawer Header */}
              <div className="px-4 h-14 border-b border-[#e7e8eb] flex items-center justify-between shrink-0">
                <BrandLogo
                  lang={lang}
                  siteName={siteSettings.siteName}
                  siteNameBn={siteSettings.siteNameBn}
                  tagline={siteSettings.tagline}
                  logoUrl={siteSettings.logoUrl}
                  variant="compact"
                />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 text-[#222] hover:text-[#fb5300]"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Search */}
              <div className="p-4 border-b border-[#e7e8eb]">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder={lang === "bn" ? "পণ্য খুঁজুন..." : "Enter your keywords"}
                    className="w-full bg-[#f5f5f5] border border-[#e0e0e0] px-3.5 py-2.5 pr-10 text-sm outline-none focus:border-black"
                  />
                  <button
                    type="submit"
                    className="absolute right-0 top-0 bottom-0 px-3 text-black hover:text-[#fb5300]"
                    aria-label="Submit search"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                </form>
              </div>

              {/* Nav Links */}
              <div className="flex-1 divide-y divide-[#f0f0f0] text-sm font-semibold">
                <Link
                  href="/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300]"
                >
                  <span>{lang === "bn" ? "হোম" : "Home"}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
                <Link
                  href="/products"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300]"
                >
                  <span>{lang === "bn" ? "সব পণ্য" : "All Products"}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300]"
                >
                  <span>{lang === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Order"}</span>
                  <Package className="w-4 h-4 opacity-60" />
                </Link>
                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300]"
                >
                  <span>{lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account"}</span>
                  <User className="w-4 h-4 opacity-60" />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setIsWishlistOpen(true);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300] text-left"
                >
                  <span>
                    {lang === "bn" ? "উইশলিস্ট" : "Wishlist"} ({wishlistCount || 0})
                  </span>
                  <Heart className="w-4 h-4 opacity-60" />
                </button>
                <Link
                  href="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between px-4 py-3.5 hover:text-[#fb5300]"
                >
                  <span>{lang === "bn" ? "যোগাযোগ" : "Contact Us"}</span>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </Link>
              </div>

              {/* Categories Section */}
              <div className="p-4 bg-[#f8f8f8] border-t border-[#e7e8eb]">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#fb5300] mb-2.5">
                  {lang === "bn" ? "ক্যাটাগরি সমূহ" : "COLLECTIONS"}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.slice(0, 8).map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryClick(cat.id)}
                      className="px-2.5 py-1.5 bg-white border border-[#e7e8eb] text-xs font-medium text-[#222222] hover:border-black hover:text-[#fb5300]"
                    >
                      {lang === "bn" ? cat.nameBn || cat.id : cat.id}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact + Currency Footer */}
              <div className="p-4 border-t border-[#e7e8eb] space-y-2 text-xs text-[#3f4045]">
                <p className="font-semibold text-black">
                  Call Us: <a href={`tel:${hotlineDisplay}`} className="hover:text-[#fb5300]">{hotlineDisplay}</a>
                </p>
                <p>
                  Email: <a href={`mailto:${emailDisplay}`} className="hover:text-[#fb5300]">{emailDisplay}</a>
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleLang}
                    className="flex-1 py-2 border border-[#e0e0e0] bg-white font-bold uppercase text-[11px]"
                  >
                    {lang === "bn" ? "English" : "বাংলা"}
                  </button>
                  <button
                    type="button"
                    onClick={() => switchCurrency(currency === "BDT" ? "USD" : "BDT")}
                    className="flex-1 py-2 border border-[#e0e0e0] bg-white font-bold uppercase text-[11px]"
                  >
                    {currency}
                  </button>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
