"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import LuxuryBreadcrumb from "../../components/LuxuryBreadcrumb";
import CartDrawer from "../../components/CartDrawer";
import WishlistDrawer from "../../components/WishlistDrawer";
import AIChatAssistant from "../../components/AIChatAssistant";
import MobileBottomNav from "../../components/MobileBottomNav";
import { useStore } from "../../context/StoreContext";
import { useCMS } from "../../context/CMSContext";
import { useLanguage } from "../../context/LanguageContext";
import { bdDivisions, bdDistrictsByDivision, localPaymentMethods } from "../../lib/bdData";
import { LUXURY_EASE } from "../../components/MotionPrimitives";
import { PaymentPartnerIcon, AcceptedPaymentsStrip } from "../../components/PaymentBadges";
import { trackMetaEvent, generateEventId, getMetaBrowserCookies } from "../../lib/metaPixel";
import { getStoredAttribution, getOrCreateVisitorSessionId, detectDeviceType } from "../../lib/attribution";
import {
  ShoppingBag,
  Truck,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowRight,
  Tag,
  CreditCard,
  Printer,
  AlertCircle,
  Lock,
  Plus,
  Minus,
  Trash2
} from "lucide-react";

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, updateCartQty, removeFromCart, formatMoney, user } = useStore();
  const { siteSettings } = useCMS();
  const { lang } = useLanguage();

  // Form State
  const [customerName, setCustomerName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [division, setDivision] = useState(user.division || "Chittagong (চট্টগ্রাম)");
  const [district, setDistrict] = useState(user.district || "Chittagong (চট্টগ্রাম)");
  const [address, setAddress] = useState(user.address || "");
  const [deliveryNotes, setDeliveryNotes] = useState("");

  // Payment, Shipping & Coupon
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [availableGateways, setAvailableGateways] = useState(localPaymentMethods);
  const [shippingRates, setShippingRates] = useState({ inside: 60, suburb: 100, outside: 120 });
  const [senderNumber, setSenderNumber] = useState("");
  const [transactionRef, setTransactionRef] = useState("");

  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null); // { code, discountAmount, freeShipping }
  const [couponError, setCouponError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const [showNotesInput, setShowNotesInput] = useState(false);
  const [showCouponInput, setShowCouponInput] = useState(false);

  // Order Complete State
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    fetch("/api/shipping", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.methods) && data.methods.length > 0) {
          const insideM = data.methods.find((m) => m.code === "INSIDE_DHAKA");
          const suburbM = data.methods.find((m) => m.code === "SUBURB_DHAKA");
          const outsideM = data.methods.find((m) => m.code === "OUTSIDE_DHAKA");
          setShippingRates({
            inside: insideM ? Number(insideM.baseFee) : 60,
            suburb: suburbM ? Number(suburbM.baseFee) : 100,
            outside: outsideM ? Number(outsideM.baseFee) : 120,
          });
        }
      })
      .catch(() => {});

    fetch("/api/payments", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (Array.isArray(data?.gateways) && data.gateways.length > 0) {
          setAvailableGateways(
            data.gateways.map((g) => {
              const isCard = /sslcommerz|card/i.test(g.code || "");
              return {
                id: g.code.toLowerCase(),
                code: g.code,
                name: isCard ? "Visa / Mastercard / Amex" : g.name,
                nameBn: isCard ? "ডেবিট / ক্রেডিট কার্ড" : (g.nameBn || g.name),
                descriptionEn: g.description || "",
                descriptionBn: g.descriptionBn || g.description || "",
                badgeEn: g.badgeEn || "Verified",
                badgeBn: g.badgeBn || "নিরাপদ",
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (cart.length === 0) return;
    trackMetaEvent("InitiateCheckout", {
      content_ids: cart.map((i) => i.id),
      content_type: "product",
      num_items: cart.reduce((s, i) => s + Number(i.quantity || 1), 0),
      value: Number(cartSubtotal || 0),
      currency: "BDT",
    });
  }, [cart.length]);

  // Delivery Fee Calculation matching POST /api/orders
  const freeThreshold = Number(siteSettings?.freeDeliveryThreshold ?? 1500);
  const isDhakaCity = district.includes("City") || district === "Dhaka (ঢাকা - City)";
  const isSuburb = district.includes("Suburbs") || district.includes("Gazipur") || district.includes("Narayanganj");
  const isInsideDhaka = isDhakaCity || isSuburb;
  const baseDeliveryFee = isDhakaCity ? shippingRates.inside : isSuburb ? shippingRates.suburb : shippingRates.outside;
  const isFreeDelivery = cartSubtotal >= freeThreshold || Boolean(appliedCoupon?.freeShipping);
  const deliveryFee = cartSubtotal > 0 ? (isFreeDelivery ? 0 : baseDeliveryFee) : 0;

  // Coupon Calculation matching /api/coupons & /api/orders
  const discountAmount = appliedCoupon ? Number(appliedCoupon.discountAmount || 0) : 0;
  const grandTotal = Math.max(0, cartSubtotal - discountAmount + deliveryFee);

  const availableDistricts = bdDistrictsByDivision[division] || bdDistrictsByDivision["Dhaka (ঢাকা)"];

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    setCouponError("");
    const clean = couponCode.trim().toUpperCase();
    if (!clean) return;
    try {
      const res = await fetch(`/api/coupons?validate=${encodeURIComponent(clean)}&subtotal=${cartSubtotal}`);
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon({
          code: data.coupon?.code || clean,
          discountAmount: Number(data.discountAmount || 0),
          freeShipping: Boolean(data.freeShipping),
        });
        return;
      }
      setCouponError(
        data.error || (lang === "bn" ? "ভুল বা মেয়াদোত্তীর্ণ কুপন কোড!" : "Invalid, expired, or minimum spend not met.")
      );
      return;
    } catch {
      setCouponError(lang === "bn" ? "সার্ভারের সাথে সংযোগ ব্যর্থ হয়েছে।" : "Unable to validate coupon right now.");
    }
  };

  const handlePlaceOrder = (e) => {
    e?.preventDefault();
    if (isSubmitting) return;
    setCheckoutError("");

    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setCheckoutError(
        lang === "bn"
          ? "অনুগ্রহ করে আপনার নাম, মোবাইল নম্বর এবং সম্পূর্ণ ঠিকানা লিখুন।"
          : "Please fill in your name, phone number, and delivery address."
      );
      return;
    }

    const normalizedPhone = phone.replace(/[০-৯]/g, (d) => "০১২৩৪৫৬৭৮৯".indexOf(d));
    const digitsOnly = normalizedPhone.replace(/\D/g, "");
    if (digitsOnly.length < 11) {
      setCheckoutError(
        lang === "bn"
          ? "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (যেমন: 01712345678)"
          : "Please enter a valid 11-digit mobile number."
      );
      return;
    }

    const selectedGateway = availableGateways.find((g) => g.id === paymentMethod);
    const methodLabel = selectedGateway?.name || (paymentMethod === "cod" ? "Cash on Delivery" : paymentMethod.toUpperCase());
    const isCod = paymentMethod === "cod" || methodLabel.toLowerCase().includes("cash");

    if (!isCod && !transactionRef.trim()) {
      setCheckoutError(
        lang === "bn"
          ? "অনলাইন/মোবাইল পেমেন্টের জন্য আপনার Transaction ID (TrxID) লিখুন অথবা Cash on Delivery নির্বাচন করুন।"
          : "Please enter your payment Transaction ID (TrxID) or select Cash on Delivery."
      );
      return;
    }

    finalizeOrder(methodLabel, !isCod ? { senderNumber: senderNumber.trim() || phone.trim(), transactionRef: transactionRef.trim() } : null);
  };

  const finalizeOrder = async (methodName, extraPayload = null) => {
    setIsSubmitting(true);
    setCheckoutError("");
    const eventId = generateEventId("purchase");
    const { fbp, fbc, ttp } = getMetaBrowserCookies();
    const attr = getStoredAttribution();
    const visitorSessionId = getOrCreateVisitorSessionId();
    const deviceType = detectDeviceType();
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          division,
          district,
          address: address.trim(),
          deliveryNotes: deliveryNotes.trim(),
          paymentMethod: methodName,
          couponCode: appliedCoupon?.code || null,
          transactionRef: extraPayload?.transactionRef || null,
          paymentPayload: extraPayload,
          eventId,
          fbp,
          fbc,
          ttp,
          orderSource: attr.source,
          utmSource: attr.utmSource,
          utmMedium: attr.utmMedium,
          utmCampaign: attr.utmCampaign,
          visitorSessionId,
          deviceType,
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
        clearCart();
        setConfirmedOrder(data.order);
        return;
      }

      setCheckoutError(
        data?.error ||
          (lang === "bn"
            ? "অর্ডার সম্পন্ন করা যায়নি। অনুগ্রহ করে প্রোডাক্ট স্টক বা তথ্য যাচাই করে আবার চেষ্টা করুন।"
            : "Could not complete order. Please verify stock availability and try again.")
      );
    } catch {
      setCheckoutError(
        lang === "bn"
          ? "সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে ইন্টারনেট বা MySQL সার্ভার চেক করে আবার চেষ্টা করুন।"
          : "Unable to connect to the store server. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-[#FAF9F6] text-[#0C0D10] flex flex-col justify-between pb-24 lg:pb-0">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex-1 w-full space-y-8">
        <LuxuryBreadcrumb
          items={[{ label: lang === "bn" ? "অর্ডার চেকআউট" : "Checkout" }]}
        />

        {confirmedOrder ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: LUXURY_EASE }}
            className="max-w-2xl mx-auto bg-white rounded-3xl p-7 sm:p-12 shadow-luxury border border-[#E6E2D8] text-center space-y-6"
          >
            <div className="w-16 h-16 rounded-full bg-[#153E2F]/10 text-[#153E2F] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-[11px] font-bold text-[#153E2F] bg-[#153E2F]/10 px-3.5 py-1 rounded-full uppercase tracking-[0.2em]">
                {lang === "bn" ? "অর্ডার সফলভাবে নিশ্চিত হয়েছে" : "Order Confirmed"}
              </span>
              <h2 className="font-serif-luxury text-3xl sm:text-4xl font-semibold text-[#0C0D10] mt-3">
                {lang === "bn" ? "ধন্যবাদ! আপনার অর্ডারটি গৃহীত হয়েছে" : "Thank You For Your Order"}
              </h2>
              <p className="text-[13px] text-[#6E6D68] mt-1.5">
                {lang === "bn"
                  ? `অর্ডার আইডি #${confirmedOrder.id}। আপনার নম্বরে (${confirmedOrder.phone}) এসএমএস কনফার্মেশন পাঠানো হয়েছে।`
                  : `Order ID #${confirmedOrder.id}. SMS confirmation dispatched to ${confirmedOrder.phone}.`}
              </p>
            </div>

            <div className="bg-[#FAF9F6] rounded-2xl p-5 sm:p-6 border border-[#E6E2D8] text-left space-y-3 text-[13px]" id="printable-slip">
              <div className="flex justify-between pb-3 border-b border-[#E6E2D8]">
                <span className="font-semibold text-[#6E6D68]">Order ID</span>
                <span className="font-mono font-bold text-[#0C0D10] text-sm">#{confirmedOrder.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Customer</span>
                <span className="font-semibold text-[#0C0D10]">{confirmedOrder.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Delivery Address</span>
                <span className="font-semibold text-[#0C0D10] text-right max-w-[260px]">
                  {confirmedOrder.address}, {confirmedOrder.district}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Courier Partner</span>
                <span className="font-semibold text-brand-accent">{confirmedOrder.courierPartner}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Payment Mode</span>
                <span className="font-semibold text-[#153E2F]">{confirmedOrder.paymentMethod}</span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#E6E2D8] text-sm font-bold text-[#0C0D10]">
                <span>Total Amount</span>
                <span className="font-editorial text-lg text-brand-primary">{formatMoney(confirmedOrder.total)}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 no-print">
              <button
                onClick={handlePrintInvoice}
                className="w-full sm:w-auto px-6 py-3 rounded-full border border-[#E6E2D8] hover:border-brand-primary bg-white text-[#0C0D10] font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>{lang === "bn" ? "ইনভয়েস প্রিন্ট করুন" : "Print Invoice Slip"}</span>
              </button>

              <Link
                href={`/track-order?id=${confirmedOrder.id}`}
                className="w-full sm:w-auto px-7 py-3 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] flex items-center justify-center gap-2 transition-all"
              >
                <Clock className="w-4 h-4 text-brand-accentBright" />
                <span>{lang === "bn" ? "অর্ডার ট্র্যাক করুন" : "Track Order Status"}</span>
              </Link>
            </div>
          </motion.div>
        ) : cart.length === 0 ? (
          <div className="max-w-md mx-auto text-center py-20 space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#F3F1EC] text-[#6E6D68] flex items-center justify-center mx-auto">
              <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h3 className="font-editorial text-xl font-bold text-[#0C0D10]">
              {lang === "bn" ? "আপনার শপিং ব্যাগ খালি!" : "Your Bag is Empty"}
            </h3>
            <p className="text-[13px] text-[#6E6D68]">
              {lang === "bn" ? "অর্ডার করতে প্রথমে আপনার পছন্দের পণ্য ব্যাগে যোগ করুন।" : "Add pieces from our collection before checking out."}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] transition-all"
            >
              <span>{lang === "bn" ? "শপিং শুরু করুন" : "Explore Collection"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-5 sm:space-y-7">
            <div className="text-center max-w-xl mx-auto space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full inline-block">
                {lang === "bn" ? "১ মিনিটে অর্ডার • ক্যাশ অন ডেলিভারি" : "1-MINUTE EXPRESS CHECKOUT"}
              </span>
              <h1 className="font-serif-luxury text-2xl sm:text-3xl font-semibold text-[#0C0D10] tracking-tight pt-1">
                {lang === "bn" ? "অর্ডার কনফার্ম করতে তথ্য দিন" : "Fast Shipping & Order"}
              </h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-4 sm:space-y-5">
                {/* 1. Fast 4-Field Shipping Form */}
                <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E6E2D8] space-y-4">
                  <h3 className="font-editorial text-base font-bold text-[#0C0D10] flex items-center justify-between gap-2 pb-3 border-b border-[#E6E2D8]">
                    <span className="flex items-center gap-2">
                      <Truck className="w-4 h-4 text-emerald-700" />
                      <span>{lang === "bn" ? "১. আপনার নাম, ফোন ও ঠিকানা দিন" : "1. Delivery Details"}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-[#6E6D68]">
                      {lang === "bn" ? "মাত্র ৩০ সেকেন্ড" : "Quick Form"}
                    </span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13px]">
                    <div>
                      <label className="block font-semibold text-[#0C0D10] mb-1">
                        {lang === "bn" ? "আপনার নাম *" : "Full Name *"}
                      </label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={lang === "bn" ? "আপনার পূর্ণ নাম লিখুন" : "Enter your name"}
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] focus:outline-none focus:border-emerald-600 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-[#0C0D10] mb-1">
                        {lang === "bn" ? "মোবাইল নম্বর *" : "Mobile Number *"}
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="017XXXXXXXX"
                        className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] focus:outline-none focus:border-emerald-600 font-semibold transition-colors"
                      />
                    </div>
                  </div>

                  {/* Clear Delivery Zone & District Selection */}
                  <div className="rounded-2xl border border-[#E6E2D8] bg-[#FAF9F6] p-3.5 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0C0D10]">
                        {lang === "bn" ? "ডেলিভারি এরিয়া ও জেলা নির্বাচন করুন *" : "Delivery Area & District *"}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-700">
                        {isFreeDelivery
                          ? (lang === "bn" ? "ফ্রি ডেলিভারি" : "Free Delivery")
                          : `${lang === "bn" ? "চার্জ:" : "Fee:"} ${formatMoney(baseDeliveryFee)}`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDivision("Dhaka (ঢাকা)");
                          setDistrict("Dhaka (ঢাকা - City)");
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all flex items-center justify-between ${
                          isInsideDhaka
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                            : "bg-white text-[#0C0D10] border-[#E6E2D8] hover:border-emerald-600/50"
                        }`}
                      >
                        <span>{lang === "bn" ? "ঢাকার ভিতরে" : "Inside Dhaka"}</span>
                        <span>{isFreeDelivery ? "Free" : formatMoney(shippingRates.inside)}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDivision("Chittagong (চট্টগ্রাম)");
                          setDistrict("Chittagong (চট্টগ্রাম)");
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs font-bold border-2 transition-all flex items-center justify-between ${
                          !isInsideDhaka
                            ? "bg-emerald-700 text-white border-emerald-700 shadow-xs"
                            : "bg-white text-[#0C0D10] border-[#E6E2D8] hover:border-emerald-600/50"
                        }`}
                      >
                        <span>{lang === "bn" ? "ঢাকার বাইরে" : "Outside Dhaka"}</span>
                        <span>{isFreeDelivery ? "Free" : formatMoney(shippingRates.outside)}</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
                      <div>
                        <label className="block font-semibold text-[#0C0D10] mb-1">
                          {lang === "bn" ? "বিভাগ (Division) *" : "Division *"}
                        </label>
                        <select
                          value={division}
                          onChange={(e) => {
                            const nextDiv = e.target.value;
                            setDivision(nextDiv);
                            const newDists = bdDistrictsByDivision[nextDiv] || [];
                            if (newDists.length > 0) setDistrict(newDists[0]);
                          }}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#D6D1C4] bg-white text-[#0C0D10] font-semibold focus:outline-none focus:border-emerald-600"
                        >
                          {bdDivisions.map((d) => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block font-semibold text-[#0C0D10] mb-1">
                          {lang === "bn" ? "জেলা নির্বাচন করুন (District) *" : "Select District *"}
                        </label>
                        <select
                          value={district}
                          onChange={(e) => setDistrict(e.target.value)}
                          className="w-full px-3 py-2.5 rounded-xl border border-[#D6D1C4] bg-white text-[#0C0D10] font-semibold focus:outline-none focus:border-emerald-600"
                        >
                          {availableDistricts.map((dst) => (
                            <option key={dst} value={dst}>{dst}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="text-[13px]">
                    <label className="block font-semibold text-[#0C0D10] mb-1">
                      {lang === "bn" ? "সম্পূর্ণ ঠিকানা (বাড়ি/রোড/থানা/জেলা) *" : "Full Delivery Address *"}
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder={lang === "bn" ? "যেমন: বাসা ১২, রোড ৪, মিরপুর ১০, ঢাকা (অথবা আপনার জেলা ও বাজারের নাম)" : "House, Road, Area, Thana & District..."}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] focus:outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowNotesInput(!showNotesInput)}
                      className="font-semibold text-[#6E6D68] hover:text-[#0C0D10] underline"
                    >
                      {showNotesInput
                        ? (lang === "bn" ? "- ডেলিভারি নোট লুকান" : "- Hide Note")
                        : (lang === "bn" ? "+ ডেলিভারি নোট যোগ করুন (ঐচ্ছিক)" : "+ Add Delivery Note")}
                    </button>
                  </div>

                  {showNotesInput && (
                    <input
                      type="text"
                      value={deliveryNotes}
                      onChange={(e) => setDeliveryNotes(e.target.value)}
                      placeholder={lang === "bn" ? "যেমন: বিকেলে কল দিয়ে ডেলিভারি করবেন" : "Optional delivery instructions..."}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] focus:outline-none focus:border-emerald-600"
                    />
                  )}
                </div>

                {/* 2. Compact Payment Method Selector */}
                <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E6E2D8] space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-editorial text-base font-bold text-[#0C0D10] flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-emerald-700" />
                      <span>{lang === "bn" ? "২. পেমেন্ট পদ্ধতি" : "2. Payment Method"}</span>
                    </h3>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                      {lang === "bn" ? "ক্যাশ অন ডেলিভারি চালু" : "COD Available"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {availableGateways.map((m) => {
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`flex items-center gap-2.5 p-3 rounded-2xl border-2 text-left transition-all ${
                            active
                              ? "border-emerald-700 bg-emerald-50/50 shadow-xs"
                              : "border-[#E6E2D8] hover:border-emerald-700/40 bg-white"
                          }`}
                        >
                          <PaymentPartnerIcon id={m.id} />
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-[#0C0D10] text-xs truncate">
                              {lang === "bn" ? m.nameBn : m.name}
                            </div>
                            <div className="text-[10px] text-[#6E6D68] truncate">
                              {lang === "bn" ? m.badgeBn : m.badgeEn}
                            </div>
                          </div>
                          {active && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod !== "cod" && (
                    <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-brand-accent/35 space-y-2.5 text-[13px]">
                      <p className="font-semibold text-[#0C0D10] text-xs">
                        {lang === "bn"
                          ? `নম্বর: ${siteSettings?.whatsappNumber || siteSettings?.hotline || "01712-000777"} — মোট ${formatMoney(grandTotal)} পাঠিয়ে নিচে TrxID দিন:`
                          : `Send ${formatMoney(grandTotal)} to (${siteSettings?.whatsappNumber || siteSettings?.hotline || "01712-000777"}) & enter TrxID:`}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <input
                          type="tel"
                          value={senderNumber}
                          onChange={(e) => setSenderNumber(e.target.value)}
                          placeholder={lang === "bn" ? "সেন্ডার নম্বর (ঐচ্ছিক)" : "Sender Number (Optional)"}
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E2D8]"
                        />
                        <input
                          type="text"
                          required
                          value={transactionRef}
                          onChange={(e) => setTransactionRef(e.target.value)}
                          placeholder={lang === "bn" ? "Transaction ID (TrxID) *" : "Transaction ID (TrxID) *"}
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E6E2D8] font-mono font-bold uppercase"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Order Summary */}
              <div className="lg:col-span-5">
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E2D8] shadow-xs space-y-5 lg:sticky lg:top-28">
                  <h3 className="font-editorial text-lg font-bold text-[#0C0D10] border-b border-[#E6E2D8] pb-3.5">
                    {lang === "bn" ? "অর্ডার সামারি" : "Order Summary"} ({cart.length})
                  </h3>

                  <div className="max-h-72 overflow-y-auto space-y-3 pr-1 text-[13px]">
                    {cart.map((item) => {
                      const keyId = item.cartItemId || item.id;
                      const maxStock = typeof item.stock === "number" && item.stock > 0 ? item.stock : 99;
                      return (
                        <div key={keyId} className="flex items-start gap-3 p-2.5 rounded-2xl bg-[#FAF9F6]/70 border border-[#E6E2D8]/70">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-14 rounded-xl object-cover bg-[#F3F1EC] shrink-0"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-start justify-between gap-2">
                              <h5 className="font-semibold text-[#0C0D10] line-clamp-1">
                                {lang === "bn" ? (item.bengaliName || item.name) : item.name}
                              </h5>
                              <button
                                type="button"
                                onClick={() => removeFromCart(keyId)}
                                className="text-[#9A9790] hover:text-rose-600 transition-colors shrink-0 p-0.5"
                                title={lang === "bn" ? "সরিয়ে ফেলুন" : "Remove item"}
                                aria-label="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {(item.selectedVariant?.color || item.selectedVariant?.size) && (
                              <span className="text-[#6E6D68] text-[11px] block">
                                {[item.selectedVariant.color, item.selectedVariant.size].filter(Boolean).join(" • ")}
                              </span>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <div className="inline-flex items-center border border-[#E6E2D8] rounded-lg bg-white p-0.5">
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(keyId, Number(item.quantity) - 1)}
                                  className="w-6 h-6 rounded-md hover:bg-[#F3F1EC] text-[#0C0D10] flex items-center justify-center transition-colors"
                                  aria-label="Decrease quantity"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold tabular-nums text-[#0C0D10]">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateCartQty(keyId, Math.min(maxStock, Number(item.quantity) + 1))}
                                  disabled={Number(item.quantity) >= maxStock}
                                  className="w-6 h-6 rounded-md hover:bg-[#F3F1EC] text-[#0C0D10] flex items-center justify-center transition-colors disabled:opacity-35"
                                  aria-label="Increase quantity"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              <span className="font-bold text-brand-primary tabular-nums shrink-0">
                                {formatMoney(item.price * item.quantity)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-3 border-t border-[#E6E2D8]">
                    {!showCouponInput && !appliedCoupon ? (
                      <button
                        type="button"
                        onClick={() => setShowCouponInput(true)}
                        className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1.5"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span>{lang === "bn" ? "কুপন কোড থাকলে এখানে চাপুন" : "Have a promo code?"}</span>
                      </button>
                    ) : (
                      <form onSubmit={handleApplyCoupon}>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="BIKRI10"
                            value={couponCode}
                            onChange={(e) => setCouponCode(e.target.value)}
                            className="flex-1 h-10 px-3.5 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] text-[13px] font-bold uppercase focus:outline-none focus:border-brand-primary transition-colors"
                          />
                          <button
                            type="submit"
                            className="h-10 px-5 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-[13px] transition-colors shrink-0"
                          >
                            {lang === "bn" ? "প্রয়োগ" : "Apply"}
                          </button>
                        </div>

                        {appliedCoupon && (
                          <div className="text-xs font-semibold text-[#153E2F] mt-2 flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {appliedCoupon.code}{" "}
                                {appliedCoupon.freeShipping
                                  ? lang === "bn"
                                    ? "(ফ্রি ডেলিভারি)"
                                    : "(Free Shipping)"
                                  : `(-${formatMoney(discountAmount)})`}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => setAppliedCoupon(null)}
                              className="text-rose-600 hover:underline"
                            >
                              {lang === "bn" ? "সরান" : "Remove"}
                            </button>
                          </div>
                        )}
                        {couponError && (
                          <div className="text-xs font-semibold text-rose-600 mt-2 flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>{couponError}</span>
                          </div>
                        )}
                      </form>
                    )}
                  </div>

                  <div className="space-y-2.5 pt-4 border-t border-[#E6E2D8] text-[13px]">
                    <div className="flex justify-between text-[#6E6D68]">
                      <span>{lang === "bn" ? "পণ্যের মোট মূল্য:" : "Subtotal:"}</span>
                      <span className="font-semibold text-[#0C0D10]">{formatMoney(cartSubtotal)}</span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex justify-between text-[#153E2F] font-semibold">
                        <span>{lang === "bn" ? `কুপন ছাড় (${appliedCoupon?.code}):` : `Discount (${appliedCoupon?.code}):`}</span>
                        <span>- {formatMoney(discountAmount)}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-[#6E6D68]">
                      <span>{lang === "bn" ? `ডেলিভারি চার্জ (${isInsideDhaka ? "ঢাকা" : "ঢাকার বাইরে"}):` : "Delivery Fee:"}</span>
                      <span className="font-semibold text-[#0C0D10]">
                        {deliveryFee === 0 ? (
                          <span className="text-[#153E2F] font-bold uppercase">Complimentary</span>
                        ) : (
                          formatMoney(deliveryFee)
                        )}
                      </span>
                    </div>

                    <div className="flex justify-between pt-3 border-t border-[#E6E2D8] text-base font-bold text-[#0C0D10]">
                      <span className="font-editorial">{lang === "bn" ? "সর্বমোট প্রদেয়:" : "Grand Total:"}</span>
                      <span className="font-editorial text-xl text-brand-primary">{formatMoney(grandTotal)}</span>
                    </div>
                  </div>

                  {checkoutError && (
                    <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-[13px] font-semibold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{checkoutError}</span>
                    </div>
                  )}

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.985 }}
                    whileHover={{ y: -1 }}
                    disabled={isSubmitting}
                    onClick={handlePlaceOrder}
                    className="btn-sheen relative w-full h-14 px-5 rounded-2xl overflow-hidden bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981] hover:brightness-110 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm sm:text-[15px] flex items-center justify-between gap-3 shadow-[0_14px_34px_-8px_rgba(5,150,105,0.65)] ring-2 ring-emerald-400/40 transition-all group"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
                      </span>
                      <span className="flex flex-col items-start leading-tight text-left">
                        <span>
                          {isSubmitting
                            ? lang === "bn"
                              ? "অর্ডার প্রসেস হচ্ছে..."
                              : "Processing Order..."
                            : lang === "bn"
                            ? "এখনই অর্ডার কনফার্ম করুন"
                            : "Confirm Order • Buy Now"}
                        </span>
                        {!isSubmitting && (
                          <span className="text-[10px] font-medium text-emerald-100">
                            {lang === "bn" ? "ক্লিক করেই অর্ডার সম্পন্ন করুন" : "Click to complete your order"}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="flex items-center gap-2 shrink-0">
                      <span className="px-3 py-1 rounded-xl bg-white text-[#047857] font-extrabold text-[13px] tabular-nums shadow-xs">
                        {formatMoney(grandTotal)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                    </span>
                  </motion.button>

                  <div className="p-3.5 bg-[#FAF9F6] rounded-2xl border border-[#E6E2D8] text-xs text-[#6E6D68] text-center space-y-2">
                    <ShieldCheck className="w-4 h-4 text-[#153E2F] mx-auto" />
                    <p className="font-semibold text-[#0C0D10]">{lang === "bn" ? "১০০% নিরাপদ ও সুরক্ষিত কেনাকাটা" : "256-Bit Encrypted Checkout"}</p>
                    <p>{lang === "bn" ? "ডেলিভারি ম্যানের সামনে পণ্য দেখে মূল্য পরিশোধের সুবিধা" : "Inspect package upon doorstep arrival before paying"}</p>
                    <div className="flex justify-center pt-1">
                      <AcceptedPaymentsStrip compact />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Express Confirm Bar during active Checkout */}
      {!confirmedOrder && cart.length > 0 && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-lg border-t border-[#E6E2D8] px-4 py-3 shadow-luxury">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E6D68] block">
                {lang === "bn" ? "সর্বমোট প্রদেয়" : "Total Payable"}
              </span>
              <span className="font-editorial text-lg font-bold text-brand-primary tabular-nums">
                {formatMoney(grandTotal)}
              </span>
            </div>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handlePlaceOrder}
              className="flex-1 max-w-[240px] h-12 px-4 rounded-xl bg-gradient-to-r from-[#047857] via-[#059669] to-[#10B981] hover:brightness-110 disabled:opacity-60 text-white font-bold text-[13px] flex items-center justify-center gap-2 shadow-[0_10px_25px_-6px_rgba(5,150,105,0.65)] ring-1 ring-emerald-400/50 transition-all"
            >
              <CheckCircle2 className="w-4 h-4 text-white shrink-0" />
              <span>
                {isSubmitting
                  ? lang === "bn"
                    ? "অপেক্ষা করুন..."
                    : "Processing..."
                  : lang === "bn"
                  ? "অর্ডার কনফার্ম করুন"
                  : "Buy Now • Order"}
              </span>
              <ArrowRight className="w-3.5 h-3.5 text-white shrink-0" />
            </button>
          </div>
        </div>
      )}

      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <AIChatAssistant />
      {(confirmedOrder || cart.length === 0) && <MobileBottomNav />}
    </div>
  );
}
