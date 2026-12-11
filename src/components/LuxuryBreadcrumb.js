"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

export default function LuxuryBreadcrumb({ items = [] }) {
  const { lang } = useLanguage();

  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6D68] overflow-x-auto whitespace-nowrap pb-1 no-scrollbar"
    >
      <Link href="/" className="hover:text-[#0C0D10] transition-colors">
        {lang === "bn" ? "হোম" : "Home"}
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={idx} className="inline-flex items-center gap-1.5">
            <ChevronRight className="w-3 h-3 text-[#C4BFB4] shrink-0" />
            {item.href && !isLast ? (
              <Link href={item.href} className="hover:text-[#0C0D10] transition-colors">
                {item.label}
              </Link>
            ) : (
              <span className="text-[#0C0D10] font-semibold truncate max-w-[220px]">
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
