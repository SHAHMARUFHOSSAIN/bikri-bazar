"use client";

import { useState } from "react";

/**
 * Refined boutique wordmark & fine-line geometric crest for Bikri Bazar.
 * Always keeps the brand title visible in both English and Bengali.
 */
export default function BrandLogo({
  lang = "en",
  siteName = "BIKRI BAZAR",
  siteNameBn = "বিক্রি বাজার",
  tagline = "CURATED MARKETPLACE",
  logoUrl = "",
  variant = "desktop", // 'desktop' | 'mobile' | 'compact' | 'footer'
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const hasCustomLogo = Boolean(logoUrl && !imgFailed);
  const enUpper = String(siteName || "BIKRI BAZAR").trim().toUpperCase();
  const enParts = enUpper.split(/\s+/);
  const firstWord = enParts[0] || "BIKRI";
  const restWords = enParts.slice(1).join(" ") || "BAZAR";

  const bnParts = String(siteNameBn || "বিক্রি বাজার").trim().split(/\s+/);
  const bnFirst = bnParts[0] || "বিক্রি";
  const bnRest = bnParts.slice(1).join(" ") || "বাজার";

  const isMobile = variant === "mobile";
  const isCompact = variant === "compact";
  const isFooter = variant === "footer";

  const emblemSize = isMobile
    ? "w-6 h-6"
    : isCompact
    ? "w-7 h-7"
    : isFooter
    ? "w-8 h-8"
    : "w-9 h-9";

  return (
    <span className="inline-flex items-center gap-2 sm:gap-2.5 select-none group min-w-0">
      {hasCustomLogo ? (
        <img
          src={logoUrl}
          alt={lang === "bn" ? siteNameBn : siteName}
          onError={() => setImgFailed(true)}
          className={`${
            isMobile ? "h-6 max-w-[34px]" : isFooter ? "h-8 max-w-[44px]" : "h-8 xl:h-9 max-w-[48px]"
          } w-auto object-contain shrink-0`}
        />
      ) : (
        /* Minimalist Fine-Line Boutique Crest */
        <span
          className={`relative ${emblemSize} flex items-center justify-center shrink-0`}
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 36 36"
            fill="none"
            className="w-full h-full"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Thin architectural outer octagon/diamond frame */}
            <path
              d="M18 2L32 10V26L18 34L4 26V10L18 2Z"
              stroke="#111111"
              strokeWidth="1.6"
              className="group-hover:stroke-[#fb5300] transition-colors duration-300"
            />
            {/* Refined intertwined double-line B silhouette */}
            <path
              d="M13 11.5H19.5C21.8 11.5 23.2 12.7 23.2 14.6C23.2 16.1 22.1 17.2 20.5 17.6C22.4 18.1 23.8 19.3 23.8 21.2C23.8 23.4 22.1 24.8 19.6 24.8H13V11.5Z"
              stroke="#111111"
              strokeWidth="1.7"
              strokeLinejoin="round"
            />
            <path d="M13 17.7H20.4" stroke="#FB5300" strokeWidth="1.8" strokeLinecap="round" />
            {/* Signature burnt-orange top spark */}
            <circle cx="18" cy="6.2" r="1.6" fill="#FB5300" />
          </svg>
        </span>
      )}

      {/* Always-visible Editorial Wordmark (Both EN and BN) */}
      <span className="flex flex-col items-start leading-none min-w-0">
        {lang === "bn" ? (
          <>
            <span
              className={`${
                isMobile
                  ? "text-[16px] sm:text-[18px]"
                  : isCompact
                  ? "text-[17px]"
                  : isFooter
                  ? "text-[21px]"
                  : "text-[21px] xl:text-[24px]"
              } font-bold tracking-tight flex items-center gap-1 whitespace-nowrap`}
            >
              <span className="text-[#111111]">{bnFirst}</span>
              <span className="text-[#fb5300]">{bnRest}</span>
            </span>
            {!isMobile && !isCompact && (
              <span className="flex items-center gap-1.5 mt-1">
                <span className="h-[1px] w-3 bg-[#fb5300]" />
                <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-[#6E6D68] whitespace-nowrap">
                  {enUpper}
                </span>
              </span>
            )}
          </>
        ) : (
          <>
            <span
              className={`${
                isMobile
                  ? "text-[13px] sm:text-[16px] tracking-[0.14em]"
                  : isCompact
                  ? "text-[15px] tracking-[0.16em]"
                  : isFooter
                  ? "text-[18px] tracking-[0.18em]"
                  : "text-[19px] xl:text-[22px] tracking-[0.2em]"
              } uppercase flex items-baseline whitespace-nowrap`}
            >
              <span className="font-extrabold text-[#111111]">{firstWord}</span>
              <span
                className="mx-1.5 inline-block w-1.5 h-1.5 rounded-full bg-[#fb5300] self-center shrink-0"
                aria-hidden="true"
              />
              <span className="font-normal text-[#333333] group-hover:text-[#fb5300] transition-colors">
                {restWords}
              </span>
            </span>
            {!isMobile && !isCompact && (
              <span className="flex items-center gap-2 mt-1 w-full">
                <span className="h-[1.5px] w-4 bg-[#fb5300] shrink-0" />
                <span className="text-[8px] font-semibold uppercase tracking-[0.3em] text-[#6E6D68] whitespace-nowrap">
                  {tagline || "CURATED MARKETPLACE"}
                </span>
              </span>
            )}
          </>
        )}
      </span>
    </span>
  );
}
