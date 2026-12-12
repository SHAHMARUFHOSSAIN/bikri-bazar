"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, Package, CheckCircle2, Clock, Truck, AlertCircle, Phone, MapPin } from "lucide-react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { useLanguage } from "../../context/LanguageContext";
import { useStore } from "../../context/StoreContext";
import { LUXURY_EASE } from "../../components/MotionPrimitives";

export default function TrackOrderPage() {
  const [searchInput, setSearchInput] = useState("");
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const { lang, t } = useLanguage();
  const { formatMoney } = useStore();

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const orderId = params.get("id");
      if (orderId) {
        setSearchInput(orderId);
        executeSearch(orderId);
      }
    }
  }, []);

  const executeSearch = async (idOrPhone) => {
    const term = idOrPhone.trim();
    if (!term) return;
    setHasSearched(true);

    try {
      const res = await fetch(`/api/orders?track=${encodeURIComponent(term)}`);
      if (res.ok) {
        const data = await res.json();
        if (data?.orders?.length > 0) {
          setSearchedOrder(data.orders[0]);
          return;
        }
      }
    } catch {}

    try {
      const stored = localStorage.getItem("bikri_bazar_orders");
      const orders = stored ? JSON.parse(stored) : [];
      const found = orders.find(
        (o) =>
          o.id.toLowerCase() === term.toLowerCase() ||
          o.phone.includes(term)
      );
      setSearchedOrder(found || null);
    } catch (err) {
      console.error(err);
      setSearchedOrder(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    executeSearch(searchInput);
  };

  const steps = [
    { title: t("stepPending"), en: "Order Placed", status: "Pending", icon: Clock },
    { title: t("stepConfirmed"), en: "Confirmed & Packed", status: "Confirmed", icon: CheckCircle2 },
    { title: t("stepShipped"), en: "Out for Delivery", status: "Shipped", icon: Truck },
    { title: t("stepDelivered"), en: "Delivered", status: "Delivered", icon: Package },
  ];

  const getStepIndex = (status) => {
    const up = String(status || "").toUpperCase();
    if (["NEW", "PENDING"].includes(up)) return 0;
    if (["CONFIRMED", "PROCESSING", "PACKED"].includes(up)) return 1;
    if (["SHIPPED", "OUT_FOR_DELIVERY"].includes(up)) return 2;
    if (up === "DELIVERED") return 3;
    return 0;
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-16 sm:pb-0">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex-1 w-full space-y-8">
        <LuxuryBreadcrumb items={[{ label: t("trackOrder") }]} />

        {/* Header */}
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-accent">
            <Truck className="w-3.5 h-3.5" />
            <span>{lang === "bn" ? "লাইভ পার্সেল ট্র্যাকিং" : "CONCIERGE PARCEL TRACKER"}</span>
          </span>
          <h1 className="font-serif-luxury text-3xl sm:text-5xl font-semibold text-[#0C0D10] tracking-tight">
            {t("trackOrderHeading")}
          </h1>
          <p className="text-[13px] sm:text-sm text-[#6E6D68]">
            {t("trackOrderSub")}
          </p>
        </div>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="max-w-xl mx-auto">
          <div className="relative flex items-center bg-white p-1.5 rounded-full border border-[#E6E2D8] focus-within:border-brand-primary shadow-xs transition-colors">
            <Search className="w-4 h-4 ml-4 text-[#6E6D68]" />
            <input
              type="text"
              placeholder={t("trackInputPlaceholder")}
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full px-3.5 py-2.5 text-[13px] sm:text-sm font-medium focus:outline-none bg-transparent"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] sm:text-sm transition-all shrink-0"
            >
              {t("trackBtn")}
            </button>
          </div>
        </form>

        {/* Results Area */}
        {hasSearched && (
          <div>
            {!searchedOrder ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-[#E6E2D8] max-w-xl mx-auto space-y-3">
                <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                <h3 className="font-editorial text-lg font-bold text-[#0C0D10]">
                  {t("orderNotFound")}
                </h3>
                <p className="text-[13px] text-[#6E6D68] max-w-sm mx-auto">
                  {t("orderNotFoundSub")}
                </p>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: LUXURY_EASE }}
                className="bg-white rounded-3xl border border-[#E6E2D8] p-6 sm:p-9 shadow-xs space-y-8"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-[#E6E2D8] gap-4">
                  <div>
                    <span className="text-[11px] font-bold text-brand-accent uppercase tracking-[0.2em] block">
                      {t("orderRef")}
                    </span>
                    <h2 className="font-editorial text-2xl font-bold text-brand-primary mt-0.5">
                      {searchedOrder.id}
                    </h2>
                    <span className="text-[13px] text-[#6E6D68]">
                      {t("date")} {searchedOrder.date}
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="text-[11px] font-bold text-[#6E6D68] uppercase tracking-[0.18em] block">
                      {t("totalPayable")}
                    </span>
                    <span className="font-editorial text-2xl font-bold text-brand-primary">
                      {formatMoney(searchedOrder.total)}
                    </span>
                    <span className="text-[13px] text-[#153E2F] font-semibold block">
                      {t("payment")} {searchedOrder.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* 4-Stage Visual Progress */}
                <div>
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#6E6D68] mb-5">
                    {t("deliveryProgress")}
                  </h3>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
                    {steps.map((st, idx) => {
                      const currentIdx = getStepIndex(searchedOrder.status);
                      const isCompleted = idx <= currentIdx;
                      const isCurrent = idx === currentIdx;
                      const Icon = st.icon;

                      return (
                        <div
                          key={idx}
                          className={`p-4 rounded-2xl border transition-all text-center flex flex-col items-center justify-center gap-2 ${
                            isCurrent
                              ? "bg-brand-primary border-brand-primary text-white shadow-xs"
                              : isCompleted
                              ? "bg-[#FAF9F6] border-[#153E2F]/30 text-[#153E2F]"
                              : "bg-[#FAF9F6] border-[#E6E2D8] text-[#C4BFB4]"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center ${
                              isCurrent
                                ? "bg-brand-accentBright text-brand-primary"
                                : isCompleted
                                ? "bg-[#153E2F] text-white"
                                : "bg-[#E6E2D8] text-[#6E6D68]"
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-[13px] font-bold block leading-tight">
                            {st.title}
                          </span>
                          <span className={`text-[11px] ${isCurrent ? "text-stone-300" : "text-[#6E6D68]"}`}>
                            {st.en}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Courier Partner Card */}
                <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-primary text-brand-accentBright flex items-center justify-center">
                      <Truck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0C0D10]">
                        {searchedOrder.courierPartner || "Pathao Express Logistics"}
                      </p>
                      <p className="text-xs text-[#6E6D68] font-mono">
                        Tracking: <span className="font-bold text-brand-primary">{searchedOrder.trackingNumber || `TRK-${searchedOrder.id.replace(/\D/g, "") || "552140"}`}</span>
                      </p>
                    </div>
                  </div>

                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#153E2F] bg-[#153E2F]/10 px-3 py-1 rounded-full">
                    {lang === "bn" ? "লাইভ লোকেশন সিঙ্কড" : "Live Synced"}
                  </span>
                </div>

                {/* Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-[#E6E2D8] text-[13px]">
                  <div className="space-y-2">
                    <h4 className="font-bold text-[#0C0D10] uppercase tracking-wider text-[11px]">
                      {t("recipientInfo")}
                    </h4>
                    <div className="p-4 bg-[#FAF9F6] rounded-2xl space-y-2 border border-[#E6E2D8]">
                      <p><strong>{t("name")}</strong> {searchedOrder.customerName}</p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-brand-accent" />
                        <strong>{t("phone")}</strong> {searchedOrder.phone}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-accent shrink-0 mt-0.5" />
                        <span><strong>{t("address")}</strong> {searchedOrder.address}</span>
                      </p>
                      {searchedOrder.notes && (
                        <p><strong>{t("notes")}</strong> {searchedOrder.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-[#0C0D10] uppercase tracking-wider text-[11px]">
                      {t("orderItemsDesc")}
                    </h4>
                    <div className="p-4 bg-[#FAF9F6] rounded-2xl space-y-2 border border-[#E6E2D8]">
                      <p className="font-semibold text-[#0C0D10]">{searchedOrder.items}</p>
                      <div className="pt-2 border-t border-[#E6E2D8] flex justify-between text-[#6E6D68]">
                        <span>{t("subtotal")}:</span>
                        <span className="font-semibold text-[#0C0D10]">{formatMoney(searchedOrder.subtotal)}</span>
                      </div>
                      {searchedOrder.discount > 0 && (
                        <div className="flex justify-between text-[#153E2F] font-semibold">
                          <span>{t("promoDiscount")}:</span>
                          <span>-{formatMoney(searchedOrder.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-[#6E6D68]">
                        <span>{t("deliveryFee")}:</span>
                        <span className="font-semibold text-[#0C0D10]">
                          {searchedOrder.deliveryFee === 0 ? t("freeDelivery") : formatMoney(searchedOrder.deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between font-bold text-[#0C0D10] pt-1.5 border-t border-[#E6E2D8]">
                        <span>{t("grandTotal")}:</span>
                        <span>{formatMoney(searchedOrder.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
      </main>

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AIChatAssistant />
      <MobileBottomNav />
    </div>
  );
}
