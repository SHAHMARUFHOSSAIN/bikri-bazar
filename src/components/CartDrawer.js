"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { initialCoupons } from "../lib/data";
import { X, Trash2, ArrowRight, CheckCircle2, ShoppingBag, Tag, AlertCircle, Truck, Sparkles } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "../context/LanguageContext";
import { useStore } from "../context/StoreContext";
import { LUXURY_EASE } from "./MotionPrimitives";
import { PaymentPartnerIcon, AcceptedPaymentsStrip } from "./PaymentBadges";
import { trackMetaEvent, generateEventId, getMetaBrowserCookies } from "../lib/metaPixel";

export default function CartDrawer({
  isOpen: propIsOpen,
  onClose: propOnClose,
  cart: propCart,
  onUpdateQuantity: propOnUpdateQuantity,
  onRemove: propOnRemove,
  onClearCart: propOnClearCart
} = {}) {
  const { lang, t } = useLanguage();
  const {
    cart: storeCart,
    isCartOpen: storeIsOpen,
    setIsCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    formatMoney,
    freeShippingThreshold,
    progressToFreeShipping,
    amountNeededForFreeShipping
  } = useStore();

  const isOpen = propIsOpen !== undefined ? propIsOpen : storeIsOpen;
  const onClose = propOnClose || (() => setIsCartOpen(false));
  const cart = Array.isArray(propCart) ? propCart : storeCart;
  const onUpdateQuantity = propOnUpdateQuantity || updateCartQty;
  const onRemove = propOnRemove || removeFromCart;
  const onClearCart = propOnClearCart || clearCart;

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState("");

  // Coupon State
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");

  // Checkout Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    deliveryArea: "outside-dhaka",
    address: "",
    paymentMethod: "Cash on Delivery",
    notes: ""
  });

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);

  // Discount calculation matching /api/coupons
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountAmount !== undefined) {
      discountAmount = Number(appliedCoupon.discountAmount || 0);
    } else if (appliedCoupon.discountPercent) {
      discountAmount = Math.round((subtotal * appliedCoupon.discountPercent) / 100);
    } else if (appliedCoupon.discountFlat) {
      discountAmount = appliedCoupon.discountFlat;
    }
  }

  // Delivery fee logic
  const isFreeDelivery = Boolean(appliedCoupon?.freeShipping) || appliedCoupon?.code === "FREESHIP" || subtotal >= freeShippingThreshold;
  const baseDeliveryFee = formData.deliveryArea === "outside-dhaka" ? 120 : 60;
  const deliveryFee = subtotal > 0 ? (isFreeDelivery ? 0 : baseDeliveryFee) : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryFee);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    const clean = couponInput.trim().toUpperCase();
    if (!clean) return;

    try {
      const res = await fetch(`/api/coupons?validate=${encodeURIComponent(clean)}&subtotal=${subtotal}`);
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({
          code: data.coupon?.code || clean,
          discountAmount: Number(data.discountAmount || 0),
          freeShipping: Boolean(data.freeShipping),
        });
        setCouponInput("");
        return;
      }
      setCouponError(
        data.error || (lang === "bn" ? "ভুল বা মেয়াদোত্তীর্ণ কুপন কোড!" : "Invalid, expired, or minimum spend not met.")
      );
      return;
    } catch {}

    const found = initialCoupons.find((c) => c.code.toUpperCase() === clean);
    if (!found) {
      setCouponError(lang === "bn" ? "ইনভ্যালিড কুপন কোড!" : "Invalid coupon code!");
      return;
    }
    if (found.minSpend && subtotal < found.minSpend) {
      setCouponError(
        lang === "bn"
          ? `এই কুপনের জন্য ন্যূনতম ${formatMoney(found.minSpend)} অর্ডার প্রয়োজন।`
          : `Minimum order of ${formatMoney(found.minSpend)} required for this coupon.`
      );
      return;
    }
    setAppliedCoupon(found);
    setCouponInput("");
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError("");
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError("");

    if (!formData.name.trim() || !formData.phone.trim() || !formData.address.trim()) {
      setSubmitError(
        lang === "bn"
          ? "অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা পূরণ করুন।"
          : "Please enter your name, phone number, and full delivery address."
      );
      return;
    }

    setIsSubmitting(true);
    const eventId = generateEventId("purchase");
    const { fbp, fbc, ttp } = getMetaBrowserCookies();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.name.trim(),
          phone: formData.phone.trim(),
          division: formData.deliveryArea === "inside-dhaka" ? "Dhaka (ঢাকা)" : "Outside Dhaka",
          district: formData.deliveryArea === "inside-dhaka" ? "Dhaka (ঢাকা - City)" : "Outside Dhaka",
          address: formData.address.trim(),
          deliveryNotes: formData.notes.trim(),
          paymentMethod: formData.paymentMethod,
          couponCode: appliedCoupon?.code || null,
          eventId,
          fbp,
          fbc,
          ttp,
          eventSourceUrl: typeof window !== "undefined" ? window.location.href : undefined,
          items: cart.map((i) => ({
            productId: i.id,
            variantId: i.selectedVariant?.id || null,
            quantity: i.quantity,
            selectedVariant: i.selectedVariant || null,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.order) {
        trackMetaEvent(
          "Purchase",
          {
            content_ids: cart.map((i) => i.id),
            content_type: "product",
            num_items: cart.reduce((s, i) => s + Number(i.quantity || 1), 0),
            value: Number(data.order.total || grandTotal || 0),
            currency: "BDT",
            order_id: data.order.orderNumber || data.order.id,
          },
          eventId
        );
        setPlacedOrderId(data.order.orderNumber);
        setOrderSuccess(true);
        onClearCart();
        setAppliedCoupon(null);
        return;
      }

      setSubmitError(
        data?.error ||
          (lang === "bn"
            ? "অর্ডার সম্পন্ন করা যায়নি। প্রোডাক্ট স্টক বা তথ্য যাচাই করে আবার চেষ্টা করুন।"
            : "Could not complete order. Please check product stock and try again.")
      );
    } catch {
      setSubmitError(
        lang === "bn"
          ? "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "Unable to connect to store server. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping Bag Drawer">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0C0D10]/55 backdrop-blur-sm"
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
            {/* Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: LUXURY_EASE }}
              className="w-screen max-w-md bg-[#FAF9F6] shadow-luxury-lg flex flex-col justify-between border-l border-[#E6E2D8]"
            >
              {/* Header */}
              <div className="px-6 py-5 border-b border-[#E6E2D8] flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-brand-primary text-white flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4 text-brand-accentBright" />
                  </div>
                  <div>
                    <h3 className="font-editorial text-base font-bold text-[#0C0D10]">
                      {t("yourBag")}
                    </h3>
                    <span className="text-xs font-medium text-[#6E6D68]">
                      {cart.length} {t("itemsSelected")}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ duration: 0.2 }}
                  onClick={onClose}
                  className="p-2 rounded-full hover:bg-[#F3F1EC] text-[#0C0D10] transition-colors"
                  aria-label="Close bag"
                >
                  <X className="w-5 h-5" />
                </motion.button>
              </div>

              {/* Free Shipping Progress Indicator */}
              {!orderSuccess && cart.length > 0 && (
                <div className="px-6 py-3 bg-[#F3F1EC] border-b border-[#E6E2D8] space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="flex items-center gap-1.5 text-[#0C0D10]">
                      <Truck className="w-3.5 h-3.5 text-brand-primary" />
                      {amountNeededForFreeShipping === 0 ? (
                        <span className="text-brand-primary">
                          {lang === "bn" ? "অভিনন্দন! আপনি ফ্রি ডেলিভারি আনলক করেছেন" : "Unlocked Complimentary Nationwide Delivery"}
                        </span>
                      ) : (
                        <span>
                          {lang === "bn"
                            ? `ফ্রি ডেলিভারির জন্য আর মাত্র ${formatMoney(amountNeededForFreeShipping)} যোগ করুন`
                            : `Add ${formatMoney(amountNeededForFreeShipping)} more for Complimentary Delivery`}
                        </span>
                      )}
                    </span>
                    <span className="text-[#6E6D68] font-mono">{progressToFreeShipping}%</span>
                  </div>
                  <div className="w-full h-1 bg-[#E6E2D8] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${progressToFreeShipping}%` }}
                      transition={{ duration: 0.5, ease: LUXURY_EASE }}
                      className="h-full bg-brand-primary rounded-full"
                    />
                  </div>
                </div>
              )}

              {/* Body Content */}
              <div className="flex-1 overflow-y-auto p-6">
                {orderSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4, ease: LUXURY_EASE }}
                    className="text-center py-8 space-y-5"
                  >
                    <div className="w-16 h-16 rounded-full bg-[#153E2F]/10 text-[#153E2F] flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-9 h-9" />
                    </div>
                    <div>
                      <h4 className="font-editorial text-2xl font-bold text-[#0C0D10]">
                        {t("orderSuccessTitle")}
                      </h4>
                      <p className="text-[13px] text-[#6E6D68] mt-1.5 leading-relaxed">
                        {t("orderSuccessSub")}
                      </p>
                    </div>

                    <div className="p-5 bg-white rounded-2xl border border-[#E6E2D8] inline-block w-full shadow-xs">
                      <span className="text-[11px] uppercase tracking-[0.18em] text-brand-accent font-bold block">
                        {t("yourOrderId")}
                      </span>
                      <span className="font-editorial text-2xl font-bold text-[#0C0D10] mt-1 block">{placedOrderId}</span>
                      <p className="text-xs text-[#6E6D68] mt-1.5">{t("callConfirmationNote")}</p>
                    </div>

                    <div className="flex flex-col gap-2.5 pt-2">
                      <Link
                        href={`/track-order?id=${placedOrderId}`}
                        onClick={onClose}
                        className="w-full py-3.5 rounded-full bg-brand-primary text-white text-[13px] font-semibold hover:bg-brand-primary/90 transition-colors text-center"
                      >
                        {t("trackThisOrder")}
                      </Link>

                      <button
                        onClick={() => {
                          setOrderSuccess(false);
                          setIsCheckingOut(false);
                          onClose();
                        }}
                        className="w-full py-3 rounded-full border border-[#E6E2D8] bg-white text-[#0C0D10] text-[13px] font-semibold hover:bg-[#F3F1EC] transition-colors"
                      >
                        {t("continueShopping")}
                      </button>
                    </div>
                  </motion.div>
                ) : cart.length === 0 ? (
                  <div className="text-center py-20 space-y-4">
                    <div className="w-16 h-16 rounded-full bg-[#F3F1EC] text-[#6E6D68] flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-[#0C0D10]">{t("cartEmpty")}</p>
                      <p className="text-[13px] text-[#6E6D68]">
                        {lang === "bn" ? "আপনার পছন্দের পণ্য ব্যাগে যোগ করুন" : "Discover curated pieces to fill your bag"}
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="px-6 py-3 rounded-full bg-brand-primary text-white text-[13px] font-semibold hover:bg-brand-primary/90 transition-all"
                    >
                      {t("continueShopping")}
                    </button>
                  </div>
                ) : isCheckingOut ? (
                  /* Express Checkout Form */
                  <form onSubmit={handleSubmitOrder} className="space-y-4">
                    <div className="flex items-center justify-between pb-2.5 border-b border-[#E6E2D8]">
                      <h4 className="font-editorial text-sm font-bold text-[#0C0D10]">
                        {t("checkoutInfoTitle")}
                      </h4>
                      <span className="text-xs text-[#153E2F] font-semibold">{t("payOnDeliveryNote")}</span>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1">
                        {t("fullNameLabel")}
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder={t("fullNamePlaceholder")}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-[#0C0D10] transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1">
                        {t("phoneLabel")}
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="01XXXXXXXXX"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-[#0C0D10] transition-colors"
                      />
                    </div>

                    {/* Delivery Location Selection */}
                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1.5">
                        {t("deliveryAreaLabel")}
                      </label>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, deliveryArea: "inside-dhaka" })}
                          className={`p-3 rounded-xl border text-[13px] text-left transition-all ${
                            formData.deliveryArea === "inside-dhaka"
                              ? "border-[#0C0D10] bg-[#0C0D10] text-white"
                              : "border-[#E6E2D8] bg-white text-[#0C0D10] hover:border-[#0C0D10]/40"
                          }`}
                        >
                          <span className="block font-bold">{t("insideDhaka")}</span>
                          <span className={`text-[11px] ${formData.deliveryArea === "inside-dhaka" ? "text-stone-300" : "text-[#6E6D68]"}`}>
                            {t("insideDhakaCharge")}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, deliveryArea: "outside-dhaka" })}
                          className={`p-3 rounded-xl border text-[13px] text-left transition-all ${
                            formData.deliveryArea === "outside-dhaka"
                              ? "border-[#0C0D10] bg-[#0C0D10] text-white"
                              : "border-[#E6E2D8] bg-white text-[#0C0D10] hover:border-[#0C0D10]/40"
                          }`}
                        >
                          <span className="block font-bold">{t("outsideDhaka")}</span>
                          <span className={`text-[11px] ${formData.deliveryArea === "outside-dhaka" ? "text-stone-300" : "text-[#6E6D68]"}`}>
                            {t("outsideDhakaCharge")}
                          </span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1">
                        {t("fullAddressLabel")}
                      </label>
                      <textarea
                        required
                        rows={2}
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        placeholder={t("fullAddressPlaceholder")}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-[#0C0D10] transition-colors"
                      />
                    </div>

                    {/* Payment Method */}
                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1.5">
                        {t("paymentMethodLabel")}
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px]">
                        <label
                          className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            formData.paymentMethod === "Cash on Delivery"
                              ? "border-[#0C0D10] bg-white font-bold text-[#0C0D10]"
                              : "border-[#E6E2D8] bg-white/60 text-[#6E6D68]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            checked={formData.paymentMethod === "Cash on Delivery"}
                            onChange={() => setFormData({ ...formData, paymentMethod: "Cash on Delivery" })}
                            className="accent-[#0C0D10]"
                          />
                          <PaymentPartnerIcon id="cod" />
                          <span className="truncate">{t("codRadio")}</span>
                        </label>

                        <label
                          className={`p-2.5 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                            formData.paymentMethod === "bKash / Nagad"
                              ? "border-[#0C0D10] bg-white font-bold text-[#0C0D10]"
                              : "border-[#E6E2D8] bg-white/60 text-[#6E6D68]"
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            checked={formData.paymentMethod === "bKash / Nagad"}
                            onChange={() => setFormData({ ...formData, paymentMethod: "bKash / Nagad" })}
                            className="accent-[#0C0D10]"
                          />
                          <PaymentPartnerIcon id="bkash" />
                          <span className="truncate">{t("bkashRadio")}</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#0C0D10] mb-1">
                        {t("notesLabel")}
                      </label>
                      <input
                        type="text"
                        value={formData.notes}
                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                        placeholder={t("notesPlaceholder")}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-[#0C0D10]"
                      />
                    </div>

                    {submitError && (
                      <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-semibold flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{submitError}</span>
                      </div>
                    )}

                    <div className="flex gap-2.5 pt-3">
                      <button
                        type="button"
                        onClick={() => setIsCheckingOut(false)}
                        className="flex-1 py-3 rounded-full border border-[#E6E2D8] bg-white text-[13px] font-semibold text-[#0C0D10] hover:bg-[#F3F1EC] transition-colors"
                      >
                        {t("backToCart")}
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-3 rounded-none bg-gradient-to-r from-[#fb5300] via-[#ff671a] to-[#d64700] hover:brightness-105 disabled:opacity-60 disabled:cursor-not-allowed text-white text-[13px] font-bold uppercase tracking-wider shadow-[0_10px_24px_-6px_rgba(251,83,0,0.5)] transition-all"
                      >
                        {isSubmitting
                          ? lang === "bn"
                            ? "অপেক্ষা করুন..."
                            : "Processing..."
                          : t("confirmOrder")}
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Cart item list */
                  <div className="space-y-3">
                    <AnimatePresence initial={false}>
                      {cart.map((item) => {
                        const keyId = item.cartItemId || item.id;
                        const itemTitle = lang === "bn" ? (item.bengaliName || item.name) : item.name;
                        return (
                          <motion.div
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 40 }}
                            transition={{ duration: 0.25, ease: LUXURY_EASE }}
                            key={keyId}
                            className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-[#E6E2D8] bg-white"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-16 h-16 rounded-xl object-cover bg-[#F3F1EC] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="text-[13px] font-semibold text-[#0C0D10] leading-snug line-clamp-1">
                                {itemTitle}
                              </h4>
                              {item.selectedVariant && (item.selectedVariant.color || item.selectedVariant.size) && (
                                <p className="text-[11px] text-[#6E6D68] mt-0.5">
                                  {[item.selectedVariant.color, item.selectedVariant.size].filter(Boolean).join(" • ")}
                                </p>
                              )}
                              <p className="text-[13px] text-[#0C0D10] font-bold mt-0.5">
                                {formatMoney(item.price * item.quantity)}
                              </p>

                              {/* Live Quantity Controller */}
                              <div className="flex items-center gap-2 mt-2">
                                <div className="inline-flex items-center rounded-full border border-[#E6E2D8] bg-[#FAF9F6] px-1 py-0.5">
                                  <button
                                    onClick={() => onUpdateQuantity(keyId, item.quantity - 1)}
                                    className="w-5 h-5 rounded-full text-[13px] font-bold flex items-center justify-center hover:bg-white transition-colors"
                                    aria-label="Decrease quantity"
                                  >
                                    -
                                  </button>
                                  <span className="text-xs font-bold w-6 text-center">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => onUpdateQuantity(keyId, item.quantity + 1)}
                                    className="w-5 h-5 rounded-full text-[13px] font-bold flex items-center justify-center hover:bg-white transition-colors"
                                    aria-label="Increase quantity"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>

                            <button
                              onClick={() => onRemove(keyId)}
                              className="p-2 text-[#6E6D68] hover:text-rose-600 transition-colors shrink-0"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>

                    {/* Promo Coupon Bar */}
                    <div className="pt-4 border-t border-[#E6E2D8]">
                      {appliedCoupon ? (
                        <div className="flex items-center justify-between p-3 rounded-xl bg-[#153E2F]/10 border border-[#153E2F]/20 text-[13px]">
                          <div className="flex items-center gap-1.5 text-[#153E2F] font-semibold">
                            <Tag className="w-3.5 h-3.5" />
                            <span>
                              &ldquo;{appliedCoupon.code}&rdquo; (-{formatMoney(discountAmount)})
                            </span>
                          </div>
                          <button
                            onClick={handleRemoveCoupon}
                            className="text-rose-600 font-semibold hover:underline text-xs"
                          >
                            {t("remove")}
                          </button>
                        </div>
                      ) : (
                        <form onSubmit={handleApplyCoupon} className="flex gap-2">
                          <div className="relative flex-1">
                            <Tag className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
                            <input
                              type="text"
                              placeholder={t("couponPlaceholder")}
                              value={couponInput}
                              onChange={(e) => setCouponInput(e.target.value)}
                              className="w-full pl-9 pr-3 py-2.5 rounded-full bg-white border border-[#E6E2D8] text-[13px] font-semibold uppercase focus:outline-none focus:border-[#0C0D10]"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-5 py-2.5 bg-[#fb5300] text-white text-[13px] font-bold rounded-full hover:bg-[#d64700] transition-colors"
                          >
                            {t("apply")}
                          </button>
                        </form>
                      )}
                      {couponError && (
                        <p className="text-xs text-rose-600 mt-1.5 font-medium flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {couponError}
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Footer Totals & Checkout Button */}
              {!orderSuccess && cart.length > 0 && !isCheckingOut && (
                <div className="p-6 border-t border-[#E6E2D8] bg-white space-y-2.5">
                  <div className="flex justify-between text-[13px] text-[#6E6D68]">
                    <span>{t("subtotal")}</span>
                    <span className="font-semibold text-[#0C0D10]">{formatMoney(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-[13px] text-[#fb5300] font-semibold">
                      <span>{t("promoDiscount")}</span>
                      <span>-{formatMoney(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13px] text-[#6E6D68]">
                    <span>{t("deliveryFee")}</span>
                    <span className="font-semibold text-[#0C0D10]">
                      {deliveryFee === 0 ? (
                        <span className="text-[#fb5300] font-bold">{t("freeDelivery")}</span>
                      ) : (
                        formatMoney(deliveryFee)
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-[#0C0D10] pt-2.5 border-t border-[#E6E2D8]">
                    <span className="font-editorial">{t("grandTotal")}</span>
                    <span className="font-editorial text-xl text-[#fb5300]">{formatMoney(grandTotal)}</span>
                  </div>

                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      trackMetaEvent("InitiateCheckout", {
                        content_ids: cart.map((i) => i.id),
                        content_type: "product",
                        num_items: cart.reduce((s, i) => s + Number(i.quantity || 1), 0),
                        value: Number(subtotal || 0),
                        currency: "BDT",
                      });
                      setIsCheckingOut(true);
                    }}
                    style={{ background: "linear-gradient(90deg, #FB5300 0%, #FF6B1A 55%, #D64700 100%)" }}
                    className="w-full py-3.5 rounded-none text-white font-bold uppercase tracking-wider text-[13px] sm:text-sm flex items-center justify-center gap-2 shadow-[0_12px_28px_-8px_rgba(251,83,0,0.65)] hover:brightness-105 transition-all mt-1"
                  >
                    <Sparkles className="w-4 h-4 text-white" />
                    <span>{t("proceedToCheckout")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </motion.button>

                  <Link
                    href="/checkout"
                    onClick={onClose}
                    className="w-full py-2.5 rounded-none bg-[#fff5f0] hover:bg-[#fb5300] text-[#d64700] hover:text-white border border-[#fb5300]/50 font-bold uppercase tracking-wider text-[12px] flex items-center justify-center gap-1.5 transition-all text-center"
                  >
                    <span>{lang === "bn" ? "বিস্তারিত চেকআউট পেজে যান" : "Go to Full Checkout Page"}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <div className="pt-1 flex justify-center">
                    <AcceptedPaymentsStrip compact />
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
