"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";
import { Home, Layers, Heart, ShoppingBag, User } from "lucide-react";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, wishlistCount, setIsCartOpen, setIsWishlistOpen } = useStore();
  const { lang } = useLanguage();

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 glass-luxury border-t border-[#E6E2D8] px-2 py-1.5 shadow-premium-lg">
      <div className="flex items-center justify-around">
        {/* Home */}
        <Link
          href="/"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all relative ${
            pathname === "/" ? "text-brand-primary font-bold" : "text-[#6E6D68]"
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">{lang === "bn" ? "হোম" : "Home"}</span>
          {pathname === "/" && (
            <motion.span layoutId="mobileBottomDot" className="w-1 h-1 rounded-full bg-brand-accent mt-0.5" />
          )}
        </Link>

        {/* Catalog */}
        <Link
          href="/products"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all relative ${
            pathname.startsWith("/products") ? "text-brand-primary font-bold" : "text-[#6E6D68]"
          }`}
        >
          <Layers className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">{lang === "bn" ? "ক্যাটালগ" : "Shop"}</span>
          {pathname.startsWith("/products") && (
            <motion.span layoutId="mobileBottomDot" className="w-1 h-1 rounded-full bg-brand-accent mt-0.5" />
          )}
        </Link>

        {/* Wishlist Drawer */}
        <button
          onClick={() => setIsWishlistOpen(true)}
          className="flex flex-col items-center py-1 px-3 rounded-xl relative text-[#6E6D68] hover:text-brand-primary transition-all"
        >
          <Heart className="w-5 h-5" />
          {wishlistCount > 0 && (
            <span className="absolute top-0 right-2 w-4 h-4 rounded-full bg-brand-accent text-white text-[9px] font-bold flex items-center justify-center">
              {wishlistCount}
            </span>
          )}
          <span className="text-[11px] mt-0.5">{lang === "bn" ? "উইশলিস্ট" : "Wishlist"}</span>
        </button>

        {/* Cart Drawer */}
        <button
          onClick={() => setIsCartOpen(true)}
          className="flex flex-col items-center py-1 px-3 rounded-xl relative text-[#6E6D68] hover:text-brand-primary transition-all"
        >
          <ShoppingBag className="w-5 h-5" />
          {cartCount > 0 && (
            <span className="absolute top-0 right-2 w-4 h-4 rounded-full bg-brand-primary text-white text-[9px] font-bold flex items-center justify-center">
              {cartCount}
            </span>
          )}
          <span className="text-[11px] mt-0.5">{lang === "bn" ? "ব্যাগ" : "Bag"}</span>
        </button>

        {/* Account */}
        <Link
          href="/account"
          className={`flex flex-col items-center py-1 px-3 rounded-xl transition-all relative ${
            pathname === "/account" ? "text-brand-primary font-bold" : "text-[#6E6D68]"
          }`}
        >
          <User className="w-5 h-5" />
          <span className="text-[11px] mt-0.5">{lang === "bn" ? "অ্যাকাউন্ট" : "Account"}</span>
          {pathname === "/account" && (
            <motion.span layoutId="mobileBottomDot" className="w-1 h-1 rounded-full bg-brand-accent mt-0.5" />
          )}
        </Link>
      </div>
    </div>
  );
}
