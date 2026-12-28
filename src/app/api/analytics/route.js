import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import prisma from "@/lib/server/prisma";
import { requireStaffPermission } from "@/lib/server/auth";
import { roundMoney } from "@/lib/server/formatters";
import { sanitizeText, checkRateLimit, getClientIp } from "@/lib/server/security";

export const dynamic = "force-dynamic";
const REPLAY_DIR = path.join(process.cwd(), ".bb_replays");

const ALLOWED_SOURCES = new Set(["META", "TIKTOK", "GOOGLE", "WHATSAPP", "DIRECT", "OTHER"]);
const ALLOWED_DEVICES = new Set(["MOBILE", "DESKTOP", "TABLET"]);
const ALLOWED_EVENTS = new Set(["PAGE_VIEW", "VIEW_CONTENT", "ADD_TO_CART", "INITIATE_CHECKOUT", "PURCHASE"]);
const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|uptime|slurp|bingpreview|facebookexternalhit|curl|wget|python-requests/i;

function normalizeSource(raw) {
  const s = sanitizeText(raw || "", 24).toUpperCase();
  if (!s || s === "WEB") return "DIRECT";
  if (ALLOWED_SOURCES.has(s)) return s;
  if (s.includes("META") || s.includes("FB") || s.includes("IG") || s.includes("INSTAGRAM")) return "META";
  if (s.includes("TIKTOK") || s === "TT") return "TIKTOK";
  if (s.includes("GOOGLE")) return "GOOGLE";
  if (s.includes("WHATSAPP") || s === "WA") return "WHATSAPP";
  return "OTHER";
}

function getDhakaTodayStart() {
  const offsetMs = 6 * 3600_000;
  const dhakaNow = new Date(Date.now() + offsetMs);
  dhakaNow.setUTCHours(0, 0, 0, 0);
  return new Date(dhakaNow.getTime() - offsetMs);
}

export async function POST(req) {
  try {
    const ua = req.headers.get("user-agent") || "";
    if (BOT_UA_RE.test(ua)) {
      return NextResponse.json({ ok: true, skipped: "bot" });
    }

    const ip = getClientIp(req);
    const rl = checkRateLimit(`analytics:${ip}`, 180, 60_000);
    if (!rl.allowed) {
      return NextResponse.json({ ok: true, skipped: "rate_limit" });
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const sessionId = sanitizeText(body.sessionId || "", 80);
    const path = sanitizeText(body.path || "/", 250) || "/";
    if (!sessionId || path.startsWith("/admin") || path.startsWith("/api")) {
      return NextResponse.json({ ok: true, skipped: "ignored" });
    }

    const action = sanitizeText(body.action || "pageview", 20).toLowerCase();
    const source = normalizeSource(body.source);
    const deviceRaw = sanitizeText(body.deviceType || "MOBILE", 16).toUpperCase();
    const deviceType = ALLOWED_DEVICES.has(deviceRaw) ? deviceRaw : "MOBILE";
    const utmSource = sanitizeText(body.utmSource || "", 80) || null;
    const utmMedium = sanitizeText(body.utmMedium || "", 80) || null;
    const utmCampaign = sanitizeText(body.utmCampaign || "", 120) || null;
    const currentTitle = sanitizeText(body.title || "", 160) || null;
    const referrer = sanitizeText(body.referrer || "", 500) || null;
    const country = sanitizeText(
      req.headers.get("cf-ipcountry") || req.headers.get("x-vercel-ip-country") || "",
      16
    ) || null;

    const eventTypeRaw = sanitizeText(body.eventType || (action === "pageview" ? "PAGE_VIEW" : ""), 32).toUpperCase();
    const eventType = ALLOWED_EVENTS.has(eventTypeRaw) ? eventTypeRaw : null;
    const productId = sanitizeText(body.productId || "", 80) || null;
    const productName = sanitizeText(body.productName || "", 180) || null;
    const value = body.value !== undefined && body.value !== null ? Number(body.value) : null;

    const now = new Date();
    const isPageView = action === "pageview";
    const isViewContent = eventType === "VIEW_CONTENT";
    const isAddToCart = eventType === "ADD_TO_CART";
    const isCheckout = eventType === "INITIATE_CHECKOUT" || path.startsWith("/checkout");
    const isPurchase = eventType === "PURCHASE";

    const updateData = {
      currentPath: path,
      deviceType,
      lastSeenAt: now,
      ...(currentTitle ? { currentTitle } : {}),
      ...(source !== "DIRECT" ? { source } : {}),
      ...(utmSource ? { utmSource } : {}),
      ...(utmMedium ? { utmMedium } : {}),
      ...(utmCampaign ? { utmCampaign } : {}),
      ...(isPageView ? { pageViews: { increment: 1 } } : {}),
      ...(isViewContent ? { hasViewedProduct: true } : {}),
      ...(isAddToCart ? { hasAddedToCart: true } : {}),
      ...(isCheckout ? { hasInitiatedCheckout: true } : {}),
      ...(isPurchase ? { hasOrdered: true } : {}),
      ...(productName ? { lastProductName: productName } : {}),
    };

    await prisma.visitorSession.upsert({
      where: { sessionId },
      update: updateData,
      create: {
        sessionId,
        source,
        utmSource,
        utmMedium,
        utmCampaign,
        landingPath: path,
        currentPath: path,
        currentTitle,
        deviceType,
        referrer,
        ipAddress: ip,
        country,
        pageViews: 1,
        hasViewedProduct: isViewContent,
        hasAddedToCart: isAddToCart,
        hasInitiatedCheckout: isCheckout,
        hasOrdered: isPurchase,
        lastProductName: productName,
        startedAt: now,
        lastSeenAt: now,
      },
    });

    if ((isPageView || action === "event") && eventType) {
      await prisma.analyticsEvent.create({
        data: {
          sessionId,
          eventType,
          source,
          path,
          productId,
          productName,
          value: Number.isFinite(value) ? value : null,
          deviceType,
          createdAt: now,
        },
      });
    }

    // Light probabilistic cleanup (1% of hits) keeps DB lean on 1GB VPS
    if (Math.random() < 0.01) {
      const cutoff = new Date(Date.now() - 30 * 86400_000);
      await Promise.allSettled([
        prisma.analyticsEvent.deleteMany({ where: { createdAt: { lt: cutoff } } }),
        prisma.visitorSession.deleteMany({ where: { lastSeenAt: { lt: cutoff } } }),
      ]);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("POST /api/analytics error:", err);
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}

export async function GET(req) {
  const { errorResponse } = await requireStaffPermission("dashboard.view");
  if (errorResponse) return errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const range = searchParams.get("range") || "today";

    const now = new Date();
    const fiveMinsAgo = new Date(now.getTime() - 5 * 60_000);
    let rangeStart = getDhakaTodayStart();
    if (range === "24h") rangeStart = new Date(now.getTime() - 24 * 3600_000);
    else if (range === "7d") rangeStart = new Date(now.getTime() - 7 * 86400_000);
    else if (range === "30d") rangeStart = new Date(now.getTime() - 30 * 86400_000);

    const [activeSessions, activeCount, periodSessions, periodOrders, recentEvents, periodEvents] = await Promise.all([
      prisma.visitorSession.findMany({
        where: { lastSeenAt: { gte: fiveMinsAgo } },
        orderBy: { lastSeenAt: "desc" },
        take: 30,
      }),
      prisma.visitorSession.count({
        where: { lastSeenAt: { gte: fiveMinsAgo } },
      }),
      prisma.visitorSession.findMany({
        where: { lastSeenAt: { gte: rangeStart } },
        orderBy: { lastSeenAt: "desc" },
        select: {
          sessionId: true,
          source: true,
          deviceType: true,
          landingPath: true,
          currentPath: true,
          lastProductName: true,
          pageViews: true,
          hasViewedProduct: true,
          hasAddedToCart: true,
          hasInitiatedCheckout: true,
          hasOrdered: true,
          startedAt: true,
          lastSeenAt: true,
        },
      }),
      prisma.order.findMany({
        where: {
          deletedAt: null,
          status: { notIn: ["CANCELLED", "RETURNED", "REFUNDED"] },
          createdAt: { gte: rangeStart },
        },
        select: {
          orderNumber: true,
          total: true,
          source: true,
          customerName: true,
          district: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.analyticsEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 25,
      }),
      prisma.analyticsEvent.findMany({
        where: { createdAt: { gte: rangeStart } },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          sessionId: true,
          eventType: true,
          source: true,
          path: true,
          productId: true,
          productName: true,
          value: true,
          createdAt: true,
        },
      }),
    ]);

    const visitors = periodSessions.length;
    const totalPageViews = periodSessions.reduce((sum, s) => sum + Number(s.pageViews || 1), 0);
    const productViewSessions = periodSessions.filter((s) => s.hasViewedProduct).length;
    const addToCartSessions = periodSessions.filter((s) => s.hasAddedToCart).length;
    const checkoutSessions = periodSessions.filter((s) => s.hasInitiatedCheckout).length;
    const orderedSessions = periodSessions.filter((s) => s.hasOrdered).length;
    const ordersCount = periodOrders.length;
    const revenue = roundMoney(periodOrders.reduce((sum, o) => sum + Number(o.total || 0), 0));

    // Channel breakdown: META, TIKTOK, GOOGLE, WHATSAPP, DIRECT, OTHER
    const channelMap = {};
    const ensureChannel = (key) => {
      if (!channelMap[key]) {
        channelMap[key] = {
          source: key,
          visitors: 0,
          productViews: 0,
          addToCarts: 0,
          checkouts: 0,
          orders: 0,
          revenue: 0,
        };
      }
      return channelMap[key];
    };

    ["META", "TIKTOK", "DIRECT", "GOOGLE"].forEach(ensureChannel);

    for (const s of periodSessions) {
      const ch = ensureChannel(normalizeSource(s.source));
      ch.visitors += 1;
      if (s.hasViewedProduct) ch.productViews += 1;
      if (s.hasAddedToCart) ch.addToCarts += 1;
      if (s.hasInitiatedCheckout) ch.checkouts += 1;
    }

    for (const o of periodOrders) {
      const ch = ensureChannel(normalizeSource(o.source));
      ch.orders += 1;
      ch.revenue = roundMoney(ch.revenue + Number(o.total || 0));
    }

    const channels = Object.values(channelMap)
      .map((c) => ({
        ...c,
        conversionRate: c.visitors > 0 ? roundMoney((c.orders / c.visitors) * 100) : 0,
        orderSharePercent: ordersCount > 0 ? roundMoney((c.orders / ordersCount) * 100) : 0,
        visitorSharePercent: visitors > 0 ? roundMoney((c.visitors / visitors) * 100) : 0,
      }))
      .sort((a, b) => b.orders - a.orders || b.visitors - a.visitors);

    // Device split
    const devices = { MOBILE: 0, DESKTOP: 0, TABLET: 0 };
    for (const s of periodSessions) {
      const d = ALLOWED_DEVICES.has(s.deviceType) ? s.deviceType : "MOBILE";
      devices[d] += 1;
    }

    // Top pages & top viewed products
    const pageCounts = {};
    const productCounts = {};
    for (const ev of periodEvents) {
      if (ev.eventType === "PAGE_VIEW") {
        pageCounts[ev.path] = (pageCounts[ev.path] || 0) + 1;
      }
      if (ev.eventType === "VIEW_CONTENT" && ev.productName) {
        const key = ev.productId || ev.productName;
        if (!productCounts[key]) {
          productCounts[key] = {
            productId: ev.productId,
            productName: ev.productName,
            path: ev.path,
            views: 0,
            addToCarts: 0,
          };
        }
        productCounts[key].views += 1;
      }
      if (ev.eventType === "ADD_TO_CART" && ev.productName) {
        const key = ev.productId || ev.productName;
        if (!productCounts[key]) {
          productCounts[key] = {
            productId: ev.productId,
            productName: ev.productName,
            path: ev.path,
            views: 0,
            addToCarts: 0,
          };
        }
        productCounts[key].addToCarts += 1;
      }
    }

    const topPages = Object.entries(pageCounts)
      .map(([path, views]) => ({ path, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    const topProducts = Object.values(productCounts)
      .sort((a, b) => b.views - a.views || b.addToCarts - a.addToCarts)
      .slice(0, 8);

    // Hourly timeline (last 24 hours in Dhaka UTC+6)
    const offsetMs = 6 * 3600_000;
    const hourlyBuckets = {};
    for (let i = 11; i >= 0; i--) {
      const t = new Date(now.getTime() - i * 3600_000 + offsetMs);
      const hrKey = `${t.getUTCFullYear()}-${t.getUTCMonth()}-${t.getUTCDate()}-${t.getUTCHours()}`;
      const label = `${String(t.getUTCHours()).padStart(2, "0")}:00`;
      hourlyBuckets[hrKey] = { label, visitors: 0, orders: 0 };
    }
    for (const s of periodSessions) {
      const t = new Date(new Date(s.startedAt).getTime() + offsetMs);
      const hrKey = `${t.getUTCFullYear()}-${t.getUTCMonth()}-${t.getUTCDate()}-${t.getUTCHours()}`;
      if (hourlyBuckets[hrKey]) hourlyBuckets[hrKey].visitors += 1;
    }
    for (const o of periodOrders) {
      const t = new Date(new Date(o.createdAt).getTime() + offsetMs);
      const hrKey = `${t.getUTCFullYear()}-${t.getUTCMonth()}-${t.getUTCDate()}-${t.getUTCHours()}`;
      if (hourlyBuckets[hrKey]) hourlyBuckets[hrKey].orders += 1;
    }

    // Group chronological event steps per visitor session for built-in Journey Replay
    const eventsBySession = {};
    for (const ev of periodEvents) {
      if (!ev.sessionId) continue;
      if (!eventsBySession[ev.sessionId]) eventsBySession[ev.sessionId] = [];
      eventsBySession[ev.sessionId].push({
        id: ev.id,
        eventType: ev.eventType,
        path: ev.path,
        productName: ev.productName || "",
        value: ev.value || null,
        createdAt: ev.createdAt,
      });
    }

    const sessionJourneys = await Promise.all(
      periodSessions.slice(0, 20).map(async (s) => {
        const steps = (eventsBySession[s.sessionId] || []).slice(-30);
        const durationSec = Math.max(
          0,
          Math.round((new Date(s.lastSeenAt).getTime() - new Date(s.startedAt).getTime()) / 1000)
        );
        const safeKey = String(s.sessionId || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 80);
        let hasVideoReplay = false;
        if (safeKey) {
          try {
            await fs.access(path.join(REPLAY_DIR, `${safeKey}.json`));
            hasVideoReplay = true;
          } catch {}
        }
        return {
          sessionId: s.sessionId,
          source: normalizeSource(s.source),
          deviceType: s.deviceType,
          landingPath: s.landingPath || "/",
          currentPath: s.currentPath || "/",
          lastProductName: s.lastProductName || "",
          pageViews: s.pageViews,
          hasViewedProduct: s.hasViewedProduct,
          hasAddedToCart: s.hasAddedToCart,
          hasInitiatedCheckout: s.hasInitiatedCheckout,
          hasOrdered: s.hasOrdered,
          hasVideoReplay,
          startedAt: s.startedAt,
          lastSeenAt: s.lastSeenAt,
          durationSec,
          steps,
        };
      })
    );

    return NextResponse.json({
      serverTime: now.toISOString(),
      range,
      realtime: {
        activeNow: activeCount,
        sessions: activeSessions.map((s) => ({
          sessionId: s.sessionId,
          source: normalizeSource(s.source),
          utmCampaign: s.utmCampaign || "",
          deviceType: s.deviceType,
          currentPath: s.currentPath,
          currentTitle: s.currentTitle || "",
          lastProductName: s.lastProductName || "",
          pageViews: s.pageViews,
          hasViewedProduct: s.hasViewedProduct,
          hasAddedToCart: s.hasAddedToCart,
          hasInitiatedCheckout: s.hasInitiatedCheckout,
          hasOrdered: s.hasOrdered,
          secondsAgo: Math.max(0, Math.round((now.getTime() - new Date(s.lastSeenAt).getTime()) / 1000)),
        })),
      },
      summary: {
        visitors,
        totalPageViews,
        productViewSessions,
        addToCartSessions,
        checkoutSessions,
        orderedSessions: Math.max(orderedSessions, ordersCount),
        ordersCount,
        revenue,
        conversionRate: visitors > 0 ? roundMoney((ordersCount / visitors) * 100) : 0,
      },
      channels,
      devices,
      topPages,
      topProducts,
      hourly: Object.values(hourlyBuckets),
      recentEvents,
      recentOrders: periodOrders.slice(0, 10),
      sessionJourneys,
    });
  } catch (err) {
    console.error("GET /api/analytics error:", err);
    return NextResponse.json({ error: "Failed to load real-time analytics." }, { status: 500 });
  }
}
