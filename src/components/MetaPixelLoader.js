"use client";

import { useEffect, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCMS } from "../context/CMSContext";
import { parseMarketingTags } from "../lib/metaPixel";
import { captureAttribution, sendAnalyticsPing } from "../lib/attribution";

function StorefrontAnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastAnalyticsPathRef = useRef("");
  const query = searchParams?.toString() || "";
  const fullPath = query ? `${pathname}?${query}` : pathname;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!pathname || pathname.startsWith("/admin")) return;

    const attr = captureAttribution(searchParams, pathname);
    if (lastAnalyticsPathRef.current !== fullPath) {
      lastAnalyticsPathRef.current = fullPath;
      sendAnalyticsPing({
        action: "pageview",
        eventType: "PAGE_VIEW",
        path: pathname,
        source: attr.source,
        utmSource: attr.utmSource,
        utmMedium: attr.utmMedium,
        utmCampaign: attr.utmCampaign,
        title: typeof document !== "undefined" ? document.title : "",
        referrer: typeof document !== "undefined" ? document.referrer || "" : "",
      });
    }

    const timer = setInterval(() => {
      if (typeof document !== "undefined" && document.visibilityState === "visible") {
        sendAnalyticsPing({ action: "heartbeat", path: pathname });
      }
    }, 30000);

    return () => clearInterval(timer);
  }, [pathname, fullPath, searchParams]);

  return null;
}

function PixelRouteTracker({ metaPixelId, ga4MeasurementId, tiktokPixelId, clarityProjectId }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const initializedPixelRef = useRef("");
  const initializedGaRef = useRef("");
  const initializedTiktokRef = useRef("");
  const initializedClarityRef = useRef("");
  const lastTrackedPathRef = useRef("");
  const lastTiktokPathRef = useRef("");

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
    const cleanTiktok = String(tiktokPixelId || "").trim();
    if (!cleanTiktok || typeof window === "undefined") return;

    if (!window.ttq) {
      /* Standard TikTok Pixel base stub */
      (function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        const ttq = (w[t] = w[t] || []);
        ttq.methods = [
          "page",
          "track",
          "identify",
          "instances",
          "debug",
          "on",
          "off",
          "once",
          "ready",
          "alias",
          "group",
          "enableCookie",
          "disableCookie",
          "holdConsent",
          "revokeConsent",
          "grantConsent",
        ];
        ttq.setAndDefer = function (target, method) {
          target[method] = function () {
            target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (let i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
        ttq.instance = function (id) {
          const inst = ttq._i[id] || [];
          for (let n = 0; n < ttq.methods.length; n++) {
            ttq.setAndDefer(inst, ttq.methods[n]);
          }
          return inst;
        };
        ttq.load = function (id, opts) {
          const url = "https://analytics.tiktok.com/i18n/pixel/events.js";
          ttq._i = ttq._i || {};
          ttq._i[id] = [];
          ttq._i[id]._u = url;
          ttq._t = ttq._t || {};
          ttq._t[id] = +new Date();
          ttq._o = ttq._o || {};
          ttq._o[id] = opts || {};
          const s = d.createElement("script");
          s.type = "text/javascript";
          s.async = true;
          s.src = `${url}?sdkid=${encodeURIComponent(id)}&lib=${t}`;
          const first = d.getElementsByTagName("script")[0];
          first.parentNode.insertBefore(s, first);
        };
      })(window, document, "ttq");
    }

    if (initializedTiktokRef.current !== cleanTiktok) {
      window.ttq.load(cleanTiktok);
      initializedTiktokRef.current = cleanTiktok;
      lastTiktokPathRef.current = "";
    }

    if (lastTiktokPathRef.current !== fullPath) {
      window.ttq.page();
      lastTiktokPathRef.current = fullPath;
    }
  }, [tiktokPixelId, fullPath]);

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

  useEffect(() => {
    const cleanClarity = String(clarityProjectId || "").trim();
    if (!cleanClarity || typeof window === "undefined") return;
    if (!pathname || pathname.startsWith("/admin")) return;

    if (initializedClarityRef.current !== cleanClarity) {
      (function (c, l, a, r, i, t, y) {
        c[a] =
          c[a] ||
          function () {
            (c[a].q = c[a].q || []).push(arguments);
          };
        if (l.querySelector(`script[data-clarity-id="${i}"]`)) return;
        t = l.createElement(r);
        t.async = 1;
        t.src = "https://www.clarity.ms/tag/" + encodeURIComponent(i);
        t.setAttribute("data-clarity-id", i);
        y = l.getElementsByTagName(r)[0];
        y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", cleanClarity);
      initializedClarityRef.current = cleanClarity;
    }
  }, [clarityProjectId, pathname]);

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

  const hasExternalTags = Boolean(
    tags.metaPixelId || tags.ga4MeasurementId || tags.tiktokPixelId || tags.clarityProjectId
  );

  return (
    <Suspense fallback={null}>
      <StorefrontAnalyticsTracker />
      {hasExternalTags && (
        <PixelRouteTracker
          metaPixelId={tags.metaPixelId}
          ga4MeasurementId={tags.ga4MeasurementId}
          tiktokPixelId={tags.tiktokPixelId}
          clarityProjectId={tags.clarityProjectId}
        />
      )}
    </Suspense>
  );
}
