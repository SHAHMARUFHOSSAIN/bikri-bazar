"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Heart, ShoppingBag, User } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useLanguage } from "../context/LanguageContext";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { cartCount, wishlistCount, setIsCartOpen, setIsWishlistOpen } = useStore();
  const { lang } = useLanguage();

  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav
      aria-label="Mobile Bottom Navigation"
      className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-[#e7e8eb] h-14 px-2 grid grid-cols-5 items-center text-[10px] font-semibold text-[#222222]"
    >
      <Link
        href="/"
        className={`flex flex-col items-center justify-center gap-0.5 ${
          pathname === "/" ? "text-[#fb5300]" : "text-[#222222]"
        }`}
      >
        <Home className="w-[18px] h-[18px]" />
        <span>{lang === "bn" ? "হোম" : "Home"}</span>
      </Link>

      <Link
        href="/products"
        className={`flex flex-col items-center justify-center gap-0.5 ${
          pathname?.startsWith("/products") ? "text-[#fb5300]" : "text-[#222222]"
        }`}
      >
        <LayoutGrid className="w-[18px] h-[18px]" />
        <span>{lang === "bn" ? "শপ" : "Shop"}</span>
      </Link>

      <button
        type="button"
        onClick={() => setIsCartOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 text-[#222222]"
      >
        <div className="relative">
          <ShoppingBag className="w-[18px] h-[18px]" />
          <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#fb5300] text-white text-[9px] font-bold flex items-center justify-center">
            {cartCount || 0}
          </span>
        </div>
        <span>{lang === "bn" ? "ব্যাগ" : "Bag"}</span>
      </button>

      <button
        type="button"
        onClick={() => setIsWishlistOpen(true)}
        className="relative flex flex-col items-center justify-center gap-0.5 text-[#222222]"
      >
        <div className="relative">
          <Heart className="w-[18px] h-[18px]" />
          <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-black text-white text-[9px] font-bold flex items-center justify-center">
            {wishlistCount || 0}
          </span>
        </div>
        <span>{lang === "bn" ? "পছন্দ" : "Wishlist"}</span>
      </button>

      <Link
        href="/account"
        className={`flex flex-col items-center justify-center gap-0.5 ${
          pathname === "/account" ? "text-[#fb5300]" : "text-[#222222]"
        }`}
      >
        <User className="w-[18px] h-[18px]" />
        <span>{lang === "bn" ? "অ্যাকাউন্ট" : "Account"}</span>
      </Link>
    </nav>
  );
}
