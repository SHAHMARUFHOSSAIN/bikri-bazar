"use client";

import { ShieldCheck } from "lucide-react";

export function BkashLogo({ className = "h-5 w-auto" }) {
  return (
    <img
      src="/payments/bkash.webp"
      alt="bKash"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

export function NagadLogo({ className = "h-5 w-auto" }) {
  return (
    <img
      src="/payments/nagad.png"
      alt="Nagad"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

export function RocketLogo({ className = "h-5 w-auto" }) {
  return (
    <img
      src="/payments/rocket.svg"
      alt="Rocket"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

export function VisaLogo({ className = "h-4 w-auto" }) {
  return (
    <img
      src="/payments/visa.svg"
      alt="Visa"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

export function MastercardLogo({ className = "h-4 w-auto" }) {
  return (
    <img
      src="/payments/mastercard.svg"
      alt="Mastercard"
      draggable={false}
      className={`object-contain ${className}`}
    />
  );
}

export function CodEmblem({ className = "h-5 w-auto" }) {
  return (
    <svg viewBox="0 0 28 24" fill="none" className={className} aria-label="Cash on Delivery">
      <rect x="2" y="4" width="24" height="16" rx="3.5" fill="#153E2F" />
      <rect x="4.5" y="6.5" width="19" height="11" rx="2" stroke="#D4AF37" strokeWidth="1.2" />
      <circle cx="14" cy="12" r="3.4" fill="#D4AF37" />
      <text
        x="14"
        y="14.2"
        textAnchor="middle"
        fill="#0C0D10"
        fontFamily="system-ui, sans-serif"
        fontWeight="800"
        fontSize="7"
      >
        ৳
      </text>
    </svg>
  );
}

/**
 * Unified Partner Badge Icon for Checkout cards & Cart Drawer
 */
export function PaymentPartnerIcon({ id }) {
  const key = String(id || "").toLowerCase();
  if (key.includes("bkash")) {
    return (
      <div className="h-9 px-2.5 rounded-xl bg-white border border-pink-100 shadow-2xs flex items-center justify-center shrink-0">
        <BkashLogo className="h-5 w-auto" />
      </div>
    );
  }
  if (key.includes("nagad")) {
    return (
      <div className="h-9 px-2.5 rounded-xl bg-white border border-orange-100 shadow-2xs flex items-center justify-center shrink-0">
        <NagadLogo className="h-5 w-auto" />
      </div>
    );
  }
  if (key.includes("rocket")) {
    return (
      <div className="h-9 px-2.5 rounded-xl bg-white border border-purple-100 shadow-2xs flex items-center justify-center shrink-0">
        <RocketLogo className="h-5 w-auto" />
      </div>
    );
  }
  if (key.includes("card") || key.includes("ssl") || key.includes("stripe") || key.includes("paypal")) {
    return (
      <div className="h-9 px-2.5 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center gap-1.5 shrink-0">
        <VisaLogo className="h-3.5 w-auto" />
        <MastercardLogo className="h-4 w-auto" />
      </div>
    );
  }
  return (
    <div className="h-9 px-2.5 rounded-xl bg-white border border-emerald-200 shadow-2xs flex items-center gap-1.5 shrink-0">
      <CodEmblem className="h-5 w-auto" />
      <span className="text-[11px] font-extrabold tracking-wide text-[#153E2F]">COD</span>
    </div>
  );
}

/**
 * Authentic Brand-Marked Footer Payment Strip
 */
export function FooterPaymentStrip({ lang = "en" }) {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        <div className="h-9 px-2.5 rounded-xl bg-white/95 border border-white/20 flex items-center justify-center shadow-2xs">
          <BkashLogo className="h-5 w-auto" />
        </div>
        <div className="h-9 px-2.5 rounded-xl bg-white/95 border border-white/20 flex items-center justify-center shadow-2xs">
          <NagadLogo className="h-5 w-auto" />
        </div>
        <div className="h-9 px-2.5 rounded-xl bg-white/95 border border-white/20 flex items-center justify-center shadow-2xs">
          <RocketLogo className="h-5 w-auto" />
        </div>
        <div className="h-9 px-2.5 rounded-xl bg-white/95 border border-white/20 flex items-center justify-center gap-1.5 shadow-2xs">
          <VisaLogo className="h-3.5 w-auto" />
          <MastercardLogo className="h-4 w-auto" />
        </div>
      </div>

      {/* COD + SSL Encrypted Verification Pill */}
      <div className="h-9 px-3 rounded-xl bg-white/95 border border-white/20 flex items-center justify-between gap-2 shadow-2xs">
        <div className="flex items-center gap-1.5">
          <CodEmblem className="h-4 w-auto" />
          <span className="text-[11px] font-extrabold text-[#153E2F]">
            {lang === "bn" ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
          </span>
        </div>
        <span className="h-3.5 w-[1px] bg-slate-200" />
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#153E2F]">
          <ShieldCheck className="w-3.5 h-3.5" />
          256-Bit SSL
        </span>
      </div>
    </div>
  );
}

/**
 * Compact Accepted Payments Strip (for Product Detail & Checkout Summary)
 */
export function AcceptedPaymentsStrip({ compact = false }) {
  return (
    <div className={`flex flex-wrap items-center gap-1.5 ${compact ? "" : "pt-1"}`}>
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E6E2D8]">
        <CodEmblem className="h-3.5 w-auto" />
        <span className="text-[11px] font-bold text-[#153E2F]">COD</span>
      </span>
      <span className="inline-flex items-center px-2 py-1 rounded-lg bg-white border border-[#E6E2D8]">
        <BkashLogo className="h-3.5 w-auto" />
      </span>
      <span className="inline-flex items-center px-2 py-1 rounded-lg bg-white border border-[#E6E2D8]">
        <NagadLogo className="h-3.5 w-auto" />
      </span>
      <span className="inline-flex items-center px-2 py-1 rounded-lg bg-white border border-[#E6E2D8]">
        <RocketLogo className="h-3.5 w-auto" />
      </span>
      <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-lg bg-white border border-[#E6E2D8]">
        <VisaLogo className="h-3 w-auto" />
        <MastercardLogo className="h-3.5 w-auto" />
      </span>
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#153E2F]/5 border border-[#153E2F]/15 text-[11px] font-bold text-[#153E2F]">
        <ShieldCheck className="w-3 h-3" />
        <span>256-Bit SSL</span>
      </span>
    </div>
  );
}
