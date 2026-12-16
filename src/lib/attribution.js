const ATTR_STORAGE_KEY = "bb_attribution_v1";
const SESSION_STORAGE_KEY = "bb_visitor_sid";
const ATTR_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function getOrCreateVisitorSessionId() {
  if (typeof window === "undefined") return "";
  try {
    let sid = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!sid) {
      sid = `vs_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, sid);
    }
    return sid;
  } catch {
    return "";
  }
}

export function detectDeviceType() {
  if (typeof window === "undefined") return "MOBILE";
  const ua = (navigator.userAgent || "").toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "TABLET";
  if (/mobi|android|iphone|ipod/.test(ua) || window.innerWidth < 768) return "MOBILE";
  return "DESKTOP";
}

export function normalizeTrafficSource({ utmSource = "", fbclid = "", ttclid = "", gclid = "", referrer = "" }) {
  const us = String(utmSource || "").trim().toLowerCase();
  const ref = String(referrer || "").trim().toLowerCase();

  if (fbclid || ["meta", "fb", "facebook", "instagram", "ig"].some((k) => us.includes(k))) {
    return "META";
  }
  if (ttclid || ["tiktok", "tt"].includes(us) || us.includes("tiktok")) {
    return "TIKTOK";
  }
  if (gclid || us.includes("google")) {
    return "GOOGLE";
  }
  if (us.includes("whatsapp") || us === "wa") {
    return "WHATSAPP";
  }

  if (ref) {
    try {
      const refHost = new URL(referrer).hostname.toLowerCase();
      const currentHost = typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";
      if (refHost && currentHost && refHost !== currentHost && !refHost.endsWith(`.${currentHost}`)) {
        if (refHost.includes("facebook.") || refHost.includes("fb.") || refHost.includes("instagram.")) {
          return "META";
        }
        if (refHost.includes("tiktok.")) {
          return "TIKTOK";
        }
        if (refHost.includes("google.")) {
          return "GOOGLE";
        }
        if (refHost.includes("whatsapp.") || refHost.includes("wa.me")) {
          return "WHATSAPP";
        }
        return "OTHER";
      }
    } catch {
      // Ignore malformed referrer
    }
  }

  if (us) return "OTHER";
  return null;
}

export function getStoredAttribution() {
  const fallback = { source: "DIRECT", utmSource: "", utmMedium: "", utmCampaign: "", landingPath: "/" };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(ATTR_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.capturedAt || Date.now() - Number(parsed.capturedAt) > ATTR_TTL_MS) {
      return fallback;
    }
    return {
      source: parsed.source || "DIRECT",
      utmSource: parsed.utmSource || "",
      utmMedium: parsed.utmMedium || "",
      utmCampaign: parsed.utmCampaign || "",
      landingPath: parsed.landingPath || "/",
    };
  } catch {
    return fallback;
  }
}

export function captureAttribution(searchParams, pathname = "/") {
  if (typeof window === "undefined") {
    return { source: "DIRECT", utmSource: "", utmMedium: "", utmCampaign: "", landingPath: pathname };
  }

  const params = searchParams instanceof URLSearchParams ? searchParams : new URLSearchParams(window.location.search);
  const utmSource = (params.get("utm_source") || "").trim().slice(0, 80);
  const utmMedium = (params.get("utm_medium") || "").trim().slice(0, 80);
  const utmCampaign = (params.get("utm_campaign") || "").trim().slice(0, 120);
  const fbclid = (params.get("fbclid") || "").trim();
  const ttclid = (params.get("ttclid") || "").trim();
  const gclid = (params.get("gclid") || "").trim();
  const referrer = typeof document !== "undefined" ? document.referrer || "" : "";

  const detected = normalizeTrafficSource({ utmSource, fbclid, ttclid, gclid, referrer });
  const existing = getStoredAttribution();

  if (detected) {
    const record = {
      source: detected,
      utmSource: utmSource || (fbclid ? "fbclid" : ttclid ? "ttclid" : gclid ? "gclid" : ""),
      utmMedium,
      utmCampaign,
      landingPath: pathname || "/",
      capturedAt: Date.now(),
    };
    try {
      window.localStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(record));
    } catch {}
    return record;
  }

  if (existing.source && existing.source !== "DIRECT") {
    return existing;
  }

  return {
    source: "DIRECT",
    utmSource: "",
    utmMedium: "",
    utmCampaign: "",
    landingPath: pathname || "/",
  };
}

export function sendAnalyticsPing(payload = {}) {
  if (typeof window === "undefined") return;
  const path = String(payload.path || window.location.pathname || "/");
  if (path.startsWith("/admin") || path.startsWith("/api")) return;

  const sessionId = getOrCreateVisitorSessionId();
  if (!sessionId) return;

  const attr = getStoredAttribution();
  const body = JSON.stringify({
    sessionId,
    source: payload.source || attr.source || "DIRECT",
    utmSource: payload.utmSource ?? attr.utmSource ?? "",
    utmMedium: payload.utmMedium ?? attr.utmMedium ?? "",
    utmCampaign: payload.utmCampaign ?? attr.utmCampaign ?? "",
    deviceType: detectDeviceType(),
    path: path.slice(0, 250),
    ...payload,
  });

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon("/api/analytics", blob)) return;
    }
    fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
