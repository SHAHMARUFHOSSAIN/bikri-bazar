"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCMS } from "../context/CMSContext";
import { parseMarketingTags } from "../lib/metaPixel";

function PixelRouteTracker({ metaPixelId, ga4MeasurementId }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initializedPixelRef = useRef("");
  const initializedGaRef = useRef("");
  const lastTrackedPathRef = useRef("");

  const query = searchParams?.toString() || "";
  const fullPath = query ? `${pathname}?${query}` : pathname;

  useEffect(() => {
    const cleanPixel = String(metaPixelId || "").trim();
    if (!cleanPixel || typeof window === "undefined") return;

    if (!window.fbq) {
      /* Standard Meta Pixel base stub */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = "2.0";
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
    }

    if (initializedPixelRef.current !== cleanPixel) {
      window.fbq("init", cleanPixel);
      initializedPixelRef.current = cleanPixel;
      lastTrackedPathRef.current = "";
    }

    if (lastTrackedPathRef.current !== fullPath) {
      window.fbq("track", "PageView");
      lastTrackedPathRef.current = fullPath;
    }
  }, [metaPixelId, fullPath]);

  useEffect(() => {
    const cleanGa = String(ga4MeasurementId || "").trim();
    if (!cleanGa || typeof window === "undefined") return;

    if (initializedGaRef.current !== cleanGa) {
      const existing = document.querySelector(`script[data-ga-id="${cleanGa}"]`);
      if (!existing) {
        const s = document.createElement("script");
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cleanGa)}`;
        s.setAttribute("data-ga-id", cleanGa);
        document.head.appendChild(s);
      }
      window.dataLayer = window.dataLayer || [];
      window.gtag =
        window.gtag ||
        function () {
          window.dataLayer.push(arguments);
        };
      window.gtag("js", new Date());
      window.gtag("config", cleanGa, { page_path: fullPath });
      initializedGaRef.current = cleanGa;
    } else if (typeof window.gtag === "function") {
      window.gtag("config", cleanGa, { page_path: fullPath });
    }
  }, [ga4MeasurementId, fullPath]);

  return null;
}

export default function MetaPixelLoader() {
  const { siteSettings } = useCMS();
  const tags = parseMarketingTags(siteSettings?.marketingTagsJson);

  useEffect(() => {
    const code = String(tags.fbDomainVerification || "").trim();
    if (!code || typeof document === "undefined") return;
    let meta = document.querySelector('meta[name="facebook-domain-verification"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "facebook-domain-verification");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", code);
  }, [tags.fbDomainVerification]);

  if (!tags.metaPixelId && !tags.ga4MeasurementId) return null;

  return (
    <Suspense fallback={null}>
      <PixelRouteTracker
        metaPixelId={tags.metaPixelId}
        ga4MeasurementId={tags.ga4MeasurementId}
      />
    </Suspense>
  );
}
