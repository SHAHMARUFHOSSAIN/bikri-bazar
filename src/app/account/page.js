"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import ProductCard from "../../components/ProductCard";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import ProductQuickViewModal from "../../components/ProductQuickViewModal";
import CompareModal from "../../components/CompareModal";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { useStore } from "../../context/StoreContext";
import { useLanguage } from "../../context/LanguageContext";
import { initialOrders } from "../../lib/data";
import { bdDivisions, bdDistrictsByDivision } from "../../lib/bdData";
import { LUXURY_EASE } from "../../components/MotionPrimitives";
import {
  ShoppingBag,
  Heart,
  MapPin,
  Award,
  Clock,
  ShieldCheck,
  ArrowRight,
  Package,
  Sparkles,
  Lock,
  Headphones,
  LogOut,
  Plus,
  Trash2,
  KeyRound,
  User,
} from "lucide-react";

function AccountDashboardContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams?.get("tab") || "orders";
  const initialMode = searchParams?.get("mode") === "register" ? "register" : "login";

  const [activeTab, setActiveTab] = useState(initialTab);
  const {
    user,
    authUser,
    customerAddresses,
    customerOrders,
    customerTickets,
    refreshAuthUser,
    logoutCustomer,
    wishlist,
    formatMoney,
    addToCart,
    quickViewProduct,
    setQuickViewProduct,
  } = useStore();
  const { lang } = useLanguage();

  const [orders, setOrders] = useState([]);

  // Auth form states
  const [authMode, setAuthMode] = useState(initialMode); // login | register
  const [authForm, setAuthForm] = useState({ name: "", identifier: "", email: "", phone: "", password: "", totpCode: "" });
  const [needs2FA, setNeeds2FA] = useState(false);
  const [authMsg, setAuthMsg] = useState("");

  // Address form
  const [addrForm, setAddrForm] = useState({
    label: "Home", recipientName: "", phone: "", division: "Dhaka (ঢাকা)", district: "Dhaka (ঢাকা - City)", streetAddress: "", isDefault: true,
  });

  // Security states
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });
  const [twoFaSetup, setTwoFaSetup] = useState(null);
  const [twoFaVerifyCode, setTwoFaVerifyCode] = useState("");
  const [secMsg, setSecMsg] = useState("");

  // Support ticket form
  const [ticketForm, setTicketForm] = useState({ subject: "", category: "ORDER", message: "" });
  const [ticketSent, setTicketSent] = useState(false);

  useEffect(() => {
    const paramTab = searchParams?.get("tab");
    const paramMode = searchParams?.get("mode");
    if (paramTab) setActiveTab(paramTab);
    if (paramMode === "register" || paramMode === "login") setAuthMode(paramMode);
  }, [searchParams]);

  useEffect(() => {
    if (authUser) {
      setOrders(customerOrders.map((o) => ({
        ...o,
        id: o.orderNumber || o.id,
        date: o.createdAt ? new Date(o.createdAt).toISOString().split("T")[0] : o.date,
        items: Array.isArray(o.items) ? o.items.map((it) => `${it.productName} (${it.quantity}x)`).join(", ") : o.items,
      })));
      return;
    }
    try {
      const stored = localStorage.getItem("bikri_bazar_orders");
      setOrders(stored ? JSON.parse(stored) : []);
    } catch {
      setOrders([]);
    }
  }, [authUser, customerOrders]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthMsg("");
    try {
      const endpoint = authMode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload = authMode === "login"
        ? { identifier: authForm.identifier, password: authForm.password, ...(needs2FA ? { totpCode: authForm.totpCode } : {}) }
        : { name: authForm.name, email: authForm.email, phone: authForm.phone, password: authForm.password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (data.requiresTwoFactor && !data.user) {
        setNeeds2FA(true);
        if (data.error) setAuthMsg(data.error);
        return;
      }
      if (!res.ok) {
        setAuthMsg(data.error || "Authentication failed");
        return;
      }
      await refreshAuthUser();
    } catch {
      setAuthMsg("Server unavailable. Check MySQL connection.");
    }
  };

  const handleCancelOrder = async (orderNumber) => {
    if (!confirm(lang === "bn" ? "আপনি কি অর্ডারটি বাতিল করতে চান?" : "Cancel this pending order?")) return;
    const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) refreshAuthUser();
  };

  const navTabs = [
    { id: "orders", icon: ShoppingBag, label: lang === "bn" ? "আমার অর্ডারসমূহ" : "My Orders", badge: orders.length },
    { id: "wishlist", icon: Heart, label: lang === "bn" ? "পছন্দের তালিকা" : "Wishlist", badge: wishlist.length },
    { id: "loyalty", icon: Award, label: lang === "bn" ? "লয়্যালটি পয়েন্টস" : "Loyalty Rewards", badge: `${user.loyaltyPoints} pts` },
    { id: "addresses", icon: MapPin, label: lang === "bn" ? "সংরক্ষিত ঠিকানা" : "Saved Addresses" },
    { id: "support", icon: Headphones, label: lang === "bn" ? "সাপোর্ট টিকেট" : "Support Tickets", badge: customerTickets.length || undefined },
    { id: "security", icon: Lock, label: lang === "bn" ? "নিরাপত্তা ও ২FA" : "Account Security" },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        <LuxuryBreadcrumb items={[{ label: lang === "bn" ? "আমার অ্যাকাউন্ট" : "My Account" }]} />

        {/* Editorial VIP Header Banner */}
        <div className="p-7 sm:p-9 rounded-3xl bg-brand-primary text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-luxury">
          <div className="flex items-center gap-5 text-center sm:text-left">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.name || "Member"}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-brand-accentBright/60 object-cover"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-brand-accentBright/60 bg-white/10 flex items-center justify-center shrink-0">
                <User className="w-8 h-8 text-brand-accentBright" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2.5 justify-center sm:justify-start flex-wrap">
                <h1 className="font-serif-luxury text-2xl sm:text-3xl font-semibold">
                  {authUser
                    ? user.name || authUser.name
                    : lang === "bn"
                    ? "অতিথি অ্যাকাউন্ট"
                    : "Guest Account"}
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-accentBright text-brand-primary">
                  {authUser
                    ? authUser.userType !== "CUSTOMER"
                      ? authUser.roleName || "Admin"
                      : lang === "bn"
                      ? "ভেরিফাইড মেম্বার"
                      : "Verified Member"
                    : lang === "bn"
                    ? "গেস্ট"
                    : "Guest"}
                </span>
              </div>
              <p className="text-[13px] text-stone-300 mt-1">
                {authUser
                  ? [user.phone || authUser.phone, user.email || authUser.email].filter(Boolean).join(" • ")
                  : lang === "bn"
                  ? "অর্ডার, ঠিকানা ও পয়েন্ট সিঙ্ক করতে নিচে সাইন ইন বা রেজিস্টার করুন"
                  : "Sign in or create an account below to sync your orders & rewards"}
              </p>
              {authUser && (
                <button
                  onClick={logoutCustomer}
                  className="mt-2 inline-flex items-center gap-1 text-xs text-rose-300 hover:underline"
                >
                  <LogOut className="w-3 h-3" /> {lang === "bn" ? "সাইন আউট" : "Sign Out"}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 text-center">
            <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 min-w-[82px]">
              <span className="text-[11px] uppercase tracking-wider text-stone-400 block">Orders</span>
              <span className="font-editorial text-xl font-bold text-brand-accentBright">{orders.length}</span>
            </div>
            <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 min-w-[82px]">
              <span className="text-[11px] uppercase tracking-wider text-stone-400 block">Wishlist</span>
              <span className="font-editorial text-xl font-bold text-white">{wishlist.length}</span>
            </div>
            <div className="bg-white/5 px-4 py-3 rounded-2xl border border-white/10 min-w-[82px]">
              <span className="text-[11px] uppercase tracking-wider text-stone-400 block">Points</span>
              <span className="font-editorial text-xl font-bold text-emerald-400">{user.loyaltyPoints}</span>
            </div>
          </div>
        </div>

        {/* Customer Sign-In / Registration Card when not authenticated */}
        {!authUser && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E2D8] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-accent block">CUSTOMER PORTAL</span>
              <h2 className="font-editorial text-xl font-bold">
                {authMode === "login" ? (lang === "bn" ? "আপনার অ্যাকাউন্টে লগইন করুন" : "Sign In to Sync Orders & Rewards") : (lang === "bn" ? "নতুন অ্যাকাউন্ট তৈরি করুন" : "Create Your Bikri Bazar Account")}
              </h2>
              <p className="text-[13px] text-[#6E6D68] leading-relaxed">
                {lang === "bn"
                  ? "আপনার অর্ডার ইতিহাস, ঠিকানা, রিটার্ন ও লয়্যালটি পয়েন্ট সুরক্ষিতভাবে সিঙ্ক করতে লগইন বা সাইন আপ করুন।"
                  : "Access saved addresses, live order tracking, 50 welcome loyalty points, and 2FA account protection."}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="lg:col-span-7 space-y-3 text-[13px]">
              <div className="flex gap-2">
                <button type="button" onClick={() => setAuthMode("login")} className={`px-4 py-1.5 rounded-full font-semibold transition-colors ${authMode === "login" ? "bg-brand-primary text-white" : "border border-[#E6E2D8] text-[#0C0D10]"}`}>
                  {lang === "bn" ? "লগইন (Sign In)" : "Sign In"}
                </button>
                <button type="button" onClick={() => setAuthMode("register")} className={`px-4 py-1.5 rounded-full font-semibold transition-colors ${authMode === "register" ? "bg-brand-primary text-white" : "border border-[#E6E2D8] text-[#0C0D10]"}`}>
                  {lang === "bn" ? "নতুন অ্যাকাউন্ট (Sign Up)" : "Create Account"}
                </button>
              </div>
              {authMsg && <p className="text-rose-600 font-semibold">{authMsg}</p>}
              {authMode === "login" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="Email or Phone *" value={authForm.identifier} onChange={(e) => setAuthForm({ ...authForm, identifier: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                  <input required type="password" placeholder="Password *" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                  {needs2FA && <input required maxLength={6} placeholder="2FA 6-digit code" value={authForm.totpCode} onChange={(e) => setAuthForm({ ...authForm, totpCode: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-brand-primary font-mono" />}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input required placeholder="Full Name *" value={authForm.name} onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                  <input type="email" placeholder="Email (or fill Phone)" value={authForm.email} onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                  <input placeholder="Phone (017XXXXXXXX)" value={authForm.phone} onChange={(e) => setAuthForm({ ...authForm, phone: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                  <input required type="password" minLength={6} placeholder="Password (min 6) *" value={authForm.password} onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} className="px-3.5 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]" />
                </div>
              )}
              <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold hover:opacity-95 transition-opacity">
                {authMode === "login" ? (lang === "bn" ? "সাইন ইন করুন" : "Sign In") : (lang === "bn" ? "অ্যাকাউন্ট তৈরি করুন" : "Create Account")}
              </button>
            </form>
          </div>
        )}

        {/* Account Navigation & Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Sidebar */}
          <div className="lg:col-span-3 bg-white rounded-3xl p-4 border border-[#E6E2D8] space-y-1.5 text-[13px] font-semibold">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-colors ${
                    isActive ? "text-white" : "text-[#0C0D10] hover:bg-[#FAF9F6]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="accountSidebarPill"
                      transition={{ duration: 0.25, ease: LUXURY_EASE }}
                      className="absolute inset-0 bg-brand-primary rounded-2xl z-0"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </span>
                  {tab.badge !== undefined && (
                    <span className={`relative z-10 text-[11px] px-2 py-0.5 rounded-full ${isActive ? "bg-white/15 text-white" : "bg-[#FAF9F6] text-[#6E6D68]"}`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}

            {authUser && authUser.userType && authUser.userType !== "CUSTOMER" && (
              <div className="pt-2.5 border-t border-[#E6E2D8] mt-2">
                <Link
                  href="/admin"
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl text-[#0C0D10] hover:bg-brand-primary hover:text-white transition-all group"
                >
                  <ShieldCheck className="w-4 h-4 text-brand-accent group-hover:text-brand-accentBright transition-colors" />
                  <span>{lang === "bn" ? "অ্যাডমিন পোর্টাল" : "Admin Portal"}</span>
                </Link>
              </div>
            )}
          </div>

          {/* Right Panel */}
          <div className="lg:col-span-9 bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E2D8]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === "orders" && (
                  <div className="space-y-6">
                    <div>
                      <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
                        {lang === "bn" ? "অর্ডার হিস্টোরি ও ট্র্যাকিং" : "Order History & Live Status"}
                      </h3>
                      <p className="text-[13px] text-[#6E6D68]">
                        {lang === "bn" ? "আপনার সকল সাম্প্রতিক কেনাকাটার তালিকা" : "Review your purchases and track parcels"}
                      </p>
                    </div>

                    {orders.length === 0 ? (
                      <div className="py-12 text-center text-[#6E6D68] space-y-2">
                        <Package className="w-12 h-12 mx-auto text-[#C4BFB4]" />
                        <p className="text-[13px]">{lang === "bn" ? "এখনো কোনো অর্ডার করেননি।" : "No orders found."}</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-3 text-[13px] hover:border-brand-primary/40 transition-all"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E6E2D8]">
                              <div>
                                <span className="font-mono font-bold text-brand-primary text-sm">#{ord.id}</span>
                                <span className="text-[#6E6D68] ml-2">({ord.date})</span>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-brand-accent/15 text-brand-accent">
                                  {ord.status}
                                </span>
                                {authUser && ["NEW", "PENDING"].includes(String(ord.status).toUpperCase()) && (
                                  <button
                                    onClick={() => handleCancelOrder(ord.id)}
                                    className="px-3 py-1 rounded-full border border-rose-300 text-rose-600 text-[11px] font-bold hover:bg-rose-50"
                                  >
                                    Cancel
                                  </button>
                                )}
                                <Link
                                  href={`/track-order?id=${ord.id}`}
                                  className="px-3.5 py-1.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-xs flex items-center gap-1 transition-colors"
                                >
                                  <Clock className="w-3 h-3 text-brand-accentBright" />
                                  <span>{lang === "bn" ? "ট্র্যাক" : "Track"}</span>
                                </Link>
                              </div>
                            </div>

                            <p className="font-medium text-[#0C0D10] line-clamp-2">{ord.items}</p>

                            <div className="flex flex-wrap items-center justify-between text-[#6E6D68] pt-1">
                              <span>{ord.paymentMethod} • {ord.courierPartner || "Pathao Courier"}</span>
                              <span className="font-bold text-brand-primary text-sm">{formatMoney(ord.total)}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "wishlist" && (
                  <div className="space-y-6">
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
                      {lang === "bn" ? "পছন্দের পণ্যসমূহ (Wishlist)" : "Saved Wishlist"} ({wishlist.length})
                    </h3>
                    {wishlist.length === 0 ? (
                      <div className="py-12 text-center text-[#6E6D68] space-y-3">
                        <Heart className="w-12 h-12 mx-auto text-[#C4BFB4]" />
                        <p className="text-[13px]">{lang === "bn" ? "আপনার উইশলিস্টে কোনো পণ্য নেই।" : "Your wishlist is empty."}</p>
                        <Link href="/products" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-brand-primary text-white font-semibold text-[13px]">
                          <span>{lang === "bn" ? "পণ্য দেখুন" : "Explore Collection"}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                        {wishlist.map((prod) => <ProductCard key={prod.id} product={prod} />)}
                      </div>
                    )}
                  </div>
                )}

                {activeTab === "loyalty" && (
                  <div className="space-y-6">
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-brand-accent" />
                      <span>{lang === "bn" ? "বিক্রি বাজার লয়্যালটি ও রিওয়ার্ড ওয়ালেট" : "Loyalty Points & Store Credits"}</span>
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="p-6 rounded-3xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-2">
                        <span className="text-[11px] font-bold text-brand-accent uppercase tracking-[0.2em]">Available Points</span>
                        <div className="text-4xl font-bold text-brand-primary font-editorial">
                          {user.loyaltyPoints} <span className="text-sm font-sans text-[#6E6D68]">Pts</span>
                        </div>
                        <p className="text-[13px] text-[#6E6D68]">১ পয়েন্ট = ১ টাকা সমমূল্যের ছাড়।</p>
                      </div>
                      <div className="p-6 rounded-3xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-2">
                        <span className="text-[11px] font-bold text-[#153E2F] uppercase tracking-[0.2em]">Store Credit</span>
                        <div className="text-4xl font-bold text-brand-primary font-editorial">
                          {formatMoney(user.storeCredit || 150)}
                        </div>
                        <p className="text-[13px] text-[#6E6D68]">রিফান্ড ও বোনাস ব্যালেন্স।</p>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "addresses" && (
                  <div className="space-y-6 text-[13px]">
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
                      {lang === "bn" ? "সংরক্ষিত ডেলিভারি ঠিকানা" : "Saved Delivery Addresses"}
                    </h3>

                    <div className="space-y-3">
                      {(customerAddresses.length > 0 ? customerAddresses : [
                        { id: "default", label: "Home", recipientName: user.name, streetAddress: user.address, district: user.district, phone: user.phone, isDefault: true },
                      ]).map((addr) => (
                        <div key={addr.id} className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="flex items-center gap-1.5 font-bold">
                              <MapPin className="w-4 h-4 text-brand-accent" /> {addr.label} {addr.isDefault && <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">Default</span>}
                            </span>
                            <p className="font-semibold">{addr.recipientName}</p>
                            <p className="text-[#6E6D68]">{addr.streetAddress}, {addr.district}</p>
                            <p className="text-[#6E6D68]">{addr.phone}</p>
                          </div>
                          {authUser && addr.id !== "default" && (
                            <button
                              onClick={async () => {
                                await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete_address", addressId: addr.id }) });
                                refreshAuthUser();
                              }}
                              className="text-rose-500 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    {authUser && (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add_address", ...addrForm }) });
                          setAddrForm({ label: "Office", recipientName: "", phone: "", division: "Dhaka (ঢাকা)", district: "Dhaka (ঢাকা - City)", streetAddress: "", isDefault: false });
                          refreshAuthUser();
                        }}
                        className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-3"
                      >
                        <strong className="block text-sm">Add New Address</strong>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <input required placeholder="Label (Home/Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="px-3 py-2 rounded-xl bg-white border" />
                          <input required placeholder="Recipient Name" value={addrForm.recipientName} onChange={(e) => setAddrForm({ ...addrForm, recipientName: e.target.value })} className="px-3 py-2 rounded-xl bg-white border" />
                          <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="px-3 py-2 rounded-xl bg-white border" />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <select value={addrForm.division} onChange={(e) => setAddrForm({ ...addrForm, division: e.target.value, district: (bdDistrictsByDivision[e.target.value] || [])[0] || "" })} className="px-3 py-2 rounded-xl bg-white border">
                            {bdDivisions.map((d) => <option key={d} value={d}>{d}</option>)}
                          </select>
                          <select value={addrForm.district} onChange={(e) => setAddrForm({ ...addrForm, district: e.target.value })} className="px-3 py-2 rounded-xl bg-white border">
                            {(bdDistrictsByDivision[addrForm.division] || []).map((dt) => <option key={dt} value={dt}>{dt}</option>)}
                          </select>
                        </div>
                        <input required placeholder="Full Street Address *" value={addrForm.streetAddress} onChange={(e) => setAddrForm({ ...addrForm, streetAddress: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border" />
                        <button type="submit" className="px-5 py-2 rounded-full bg-brand-primary text-white font-semibold"><Plus className="w-3.5 h-3.5 inline mr-1" /> Save Address</button>
                      </form>
                    )}
                  </div>
                )}

                {activeTab === "support" && (
                  <div className="space-y-5 text-[13px]">
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">Support Tickets & Complaints</h3>
                    {customerTickets.map((t) => (
                      <div key={t.id} className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] flex justify-between">
                        <div>
                          <strong className="font-mono">{t.ticketNumber}</strong> — {t.subject}
                          <div className="text-xs text-[#6E6D68]">Category: {t.category}</div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent font-bold text-[11px] h-fit">{t.status}</span>
                      </div>
                    ))}
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ticketForm) });
                        setTicketSent(true);
                        setTicketForm({ subject: "", category: "ORDER", message: "" });
                        refreshAuthUser();
                      }}
                      className="p-5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] space-y-3"
                    >
                      <strong className="block text-sm">Open a New Support Ticket</strong>
                      {ticketSent && <p className="text-emerald-700 font-semibold">Support ticket submitted! Our concierge team will respond shortly.</p>}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input required placeholder="Subject *" value={ticketForm.subject} onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })} className="px-3 py-2 rounded-xl bg-white border" />
                        <select value={ticketForm.category} onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })} className="px-3 py-2 rounded-xl bg-white border">
                          <option value="ORDER">Order Support</option>
                          <option value="RETURN">Return / Refund Request</option>
                          <option value="COMPLAINT">Product Complaint</option>
                          <option value="PAYMENT">Payment Verification</option>
                        </select>
                      </div>
                      <textarea required rows={3} placeholder="Describe your issue..." value={ticketForm.message} onChange={(e) => setTicketForm({ ...ticketForm, message: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border" />
                      <button type="submit" className="px-5 py-2.5 rounded-full bg-brand-primary text-white font-semibold">Submit Ticket</button>
                    </form>
                  </div>
                )}

                {activeTab === "security" && (
                  <div className="space-y-6 text-[13px]">
                    <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">Account Security & Two-Factor Authentication</h3>
                    {!authUser ? (
                      <p className="text-[#6E6D68]">Sign in above to manage password and Two-Factor Authentication (2FA).</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            const r = await fetch("/api/auth/me", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "change_password", ...pwForm }) });
                            const d = await r.json();
                            setSecMsg(r.ok ? "Password changed!" : d.error);
                            setPwForm({ currentPassword: "", newPassword: "" });
                          }}
                          className="p-5 rounded-2xl bg-[#FAF9F6] border space-y-3"
                        >
                          <strong className="block text-sm">Change Password</strong>
                          <input type="password" required placeholder="Current Password" value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border" />
                          <input type="password" required minLength={6} placeholder="New Password (min 6)" value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white border" />
                          <button type="submit" className="px-5 py-2 rounded-full bg-brand-primary text-white font-semibold">Update Password</button>
                          {secMsg && <p className="font-semibold text-brand-accent">{secMsg}</p>}
                        </form>

                        <div className="p-5 rounded-2xl bg-[#FAF9F6] border space-y-3">
                          <strong className="text-sm flex items-center gap-1.5"><KeyRound className="w-4 h-4 text-brand-accent" /> Two-Factor Auth (Authenticator App)</strong>
                          <p className="text-[#6E6D68]">Status: <strong>{authUser.twoFactorEnabled ? "Enabled" : "Disabled"}</strong></p>
                          {authUser.twoFactorEnabled ? (
                            <button
                              onClick={async () => {
                                await fetch("/api/auth/2fa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "disable" }) });
                                refreshAuthUser();
                              }}
                              className="px-4 py-2 rounded-full border border-rose-300 text-rose-600 font-semibold"
                            >
                              Disable 2FA
                            </button>
                          ) : !twoFaSetup ? (
                            <button
                              onClick={async () => {
                                const r = await fetch("/api/auth/2fa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "setup" }) });
                                if (r.ok) setTwoFaSetup(await r.json());
                              }}
                              className="px-5 py-2 rounded-full bg-brand-primary text-white font-semibold"
                            >
                              Enable 2FA
                            </button>
                          ) : (
                            <div className="space-y-2">
                              <div className="p-2 rounded bg-white border font-mono text-xs break-all">Secret: {twoFaSetup.secret}</div>
                              <input maxLength={6} placeholder="Enter 6-digit code" value={twoFaVerifyCode} onChange={(e) => setTwoFaVerifyCode(e.target.value)} className="w-full px-3 py-2 rounded-xl bg-white border font-mono" />
                              <button
                                onClick={async () => {
                                  const r = await fetch("/api/auth/2fa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "enable", code: twoFaVerifyCode }) });
                                  if (r.ok) { setTwoFaSetup(null); refreshAuthUser(); }
                                }}
                                className="px-4 py-2 rounded-full bg-emerald-600 text-white font-semibold"
                              >
                                Verify & Activate 2FA
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <ProductQuickViewModal
        product={quickViewProduct}
        isOpen={!!quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        onAddToCart={(p) => addToCart(p, p.quantity || 1)}
      />
      <CompareModal />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-[13px] font-semibold text-[#6E6D68]">Loading Account...</div>}>
      <AccountDashboardContent />
    </Suspense>
  );
}
