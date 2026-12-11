"use client";

import { Lock, ShieldCheck } from "lucide-react";

export function BkashLogo({ className = "h-5 w-auto" }) {
  return (
    <svg viewBox="0 0 88 30" fill="none" className={className} aria-label="bKash">
      {/* Origami Bird Emblem */}
      <path d="M5 7L16.5 11.2L12.2 21L5 7Z" fill="#E2136E" />
      <path d="M16.5 11.2L24.5 6.5L20 15.2L16.5 11.2Z" fill="#C80F5E" />
      <path d="M12.2 21L20 15.2L25.5 19.5L12.2 21Z" fill="#E2136E" />
      <path d="M12.2 21L16.5 11.2L20 15.2L12.2 21Z" fill="#F44D95" />
      <text
        x="29"
        y="20.5"
        fill="#E2136E"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="14.5"
        letterSpacing="-0.3"
      >
        bKash
      </text>
    </svg>
  );
}

export function NagadLogo({ className = "h-5 w-auto" }) {
  return (
    <svg viewBox="0 0 88 30" fill="none" className={className} aria-label="Nagad">
      {/* Dual Flame Emblem */}
      <circle cx="14" cy="15" r="10.5" fill="#F26522" fillOpacity="0.12" />
      <path
        d="M14.6 5.5C11.4 8.7 9.8 12.1 10.6 16.4C11.1 19 12.9 20.9 15.3 21.8C13.6 19.2 13.7 16 15.6 13.5C16.8 15.1 17.3 16.9 16.7 18.8C18.5 17.1 19.2 14.3 18.1 11.4C17.2 8.9 15.7 7.1 14.6 5.5Z"
        fill="#ED1C24"
      />
      <path
        d="M13 10.2C11.5 12.3 11.2 15.1 12.6 17.5C13.4 15.5 14.1 14.2 15.5 12.8C14.7 11.7 13.9 10.9 13 10.2Z"
        fill="#F7941D"
      />
      <text
        x="29"
        y="20.2"
        fill="#ED1C24"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="14"
        letterSpacing="-0.2"
      >
        Nagad
      </text>
    </svg>
  );
}

export function RocketLogo({ className = "h-5 w-auto" }) {
  return (
    <svg viewBox="0 0 92 30" fill="none" className={className} aria-label="Rocket">
      <circle cx="14" cy="15" r="10" fill="#8C3494" />
      <path
        d="M14 8.5C16.2 10.4 17 13.3 16.3 16.4L18 18.2L15.4 18.5L14 21L12.6 18.5L10 18.2L11.7 16.4C11 13.3 11.8 10.4 14 8.5Z"
        fill="#FFFFFF"
      />
      <circle cx="14" cy="13.5" r="1.4" fill="#8C3494" />
      <text
        x="28"
        y="20"
        fill="#8C3494"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="13.5"
        letterSpacing="-0.2"
      >
        Rocket
      </text>
    </svg>
  );
}

export function VisaLogo({ className = "h-4 w-auto" }) {
  return (
    <svg viewBox="0 0 58 22" fill="none" className={className} aria-label="Visa">
      <text
        x="2"
        y="17.5"
        fill="#1A1F71"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="900"
        fontStyle="italic"
        fontSize="18"
        letterSpacing="-0.8"
      >
        VISA
      </text>
      <path d="M2 5H10.5L8.2 9.2L4.8 6.4L2 5Z" fill="#F7B600" />
    </svg>
  );
}

export function MastercardLogo({ className = "h-4 w-auto" }) {
  return (
    <svg viewBox="0 0 38 24" fill="none" className={className} aria-label="Mastercard">
      <circle cx="13.5" cy="12" r="8.5" fill="#EB001B" />
      <circle cx="24.5" cy="12" r="8.5" fill="#F79E1B" />
      <path
        d="M19 5.36A8.48 8.48 0 0 1 22 12a8.48 8.48 0 0 1-3 6.64A8.48 8.48 0 0 1 16 12a8.48 8.48 0 0 1 3-6.64Z"
        fill="#FF5F00"
      />
    </svg>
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

export function SslCommerzBadge({ className = "h-5 w-auto" }) {
  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="w-5 h-5 rounded-md bg-[#0F4C81] text-white flex items-center justify-center shrink-0">
        <Lock className="w-3 h-3 text-[#60A5FA]" />
      </span>
      <span className="font-sans font-extrabold text-[11px] tracking-tight text-[#0F4C81]">
        SSL<span className="text-[#16A34A]">COMMERZ</span>
      </span>
    </div>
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
      <span className="text-[10px] font-extrabold tracking-wide text-[#153E2F]">COD</span>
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
          <span className="text-[10px] font-extrabold text-[#153E2F]">
            {lang === "bn" ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
          </span>
        </div>
        <span className="h-3.5 w-[1px] bg-slate-200" />
        <SslCommerzBadge />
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
        <span className="text-[10px] font-bold text-[#153E2F]">COD</span>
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
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#153E2F]/5 border border-[#153E2F]/15 text-[10px] font-bold text-[#153E2F]">
        <ShieldCheck className="w-3 h-3" />
        <span>256-Bit SSL</span>
      </span>
    </div>
  );
}
