"use client";

import { useState } from "react";

/**
 * Pure Miona-style luxury editorial typographic logo for Bikri Bazar.
 * Minimal, timeless wordmark without boxy clutter; respects custom uploaded CMS logos.
 */
export default function BrandLogo({
  lang = "en",
  siteName = "BIKRI BAZAR",
  siteNameBn = "বিক্রি বাজার",
  tagline = "BANGLADESH",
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

  return (
    <span className="inline-flex items-center gap-2 select-none group">
      {hasCustomLogo && (
        <img
          src={logoUrl}
          alt={lang === "bn" ? siteNameBn : siteName}
          onError={() => setImgFailed(true)}
          className={`${
            isMobile ? "h-7 max-w-[96px]" : isFooter ? "h-9 max-w-[140px]" : "h-9 xl:h-10 max-w-[165px]"
          } w-auto object-contain shrink-0`}
        />
      )}

      {(!hasCustomLogo || lang === "bn") && (
        <span className="inline-flex flex-col items-center sm:items-start leading-none min-w-0">
          {lang === "bn" ? (
            <>
              <span
                className={`${
                  isMobile
                    ? "text-[18px] sm:text-[21px]"
                    : isCompact
                    ? "text-[19px]"
                    : isFooter
                    ? "text-[24px]"
                    : "text-[25px] xl:text-[28px]"
                } font-bold tracking-tight flex items-baseline gap-1.5 whitespace-nowrap`}
              >
                <span className="text-black">{bnFirst}</span>
                <span className="text-[#fb5300] relative">
                  {bnRest}
                  <span className="block h-[2px] w-full bg-[#fb5300] mt-0.5 transition-all group-hover:bg-black" />
                </span>
              </span>
              {!isMobile && !isCompact && (
                <span className="text-[8.5px] font-semibold uppercase tracking-[0.34em] text-[#6E6D68] mt-1.5 whitespace-nowrap">
                  {enUpper}
                </span>
              )}
            </>
          ) : (
            <>
              <span
                className={`${
                  isMobile
                    ? "text-[15px] sm:text-[18px] tracking-[0.16em]"
                    : isCompact
                    ? "text-[16px] tracking-[0.18em]"
                    : isFooter
                    ? "text-[21px] tracking-[0.22em]"
                    : "text-[22px] xl:text-[26px] tracking-[0.24em]"
                } uppercase inline-flex items-baseline gap-2 whitespace-nowrap`}
              >
                <span className="font-extrabold text-black">{firstWord}</span>
                <span className="font-light text-[#fb5300] relative">
                  {restWords}
                  <span className="block h-[1.5px] w-full bg-[#fb5300] mt-0.5 transition-all group-hover:bg-black" />
                </span>
              </span>
              {!isMobile && !isCompact && (
                <span className="text-[8px] xl:text-[8.5px] font-semibold uppercase tracking-[0.38em] text-[#6E6D68] mt-1.5 whitespace-nowrap">
                  {tagline || "BANGLADESH"}
                </span>
              )}
            </>
          )}
        </span>
      )}
    </span>
  );
}
