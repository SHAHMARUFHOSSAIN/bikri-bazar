"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Activity,
  Users,
  Eye,
  ShoppingCart,
  CreditCard,
  ShoppingBag,
  RefreshCw,
  Pause,
  Play,
  Smartphone,
  Monitor,
  Tablet,
  ArrowRight,
  TrendingUp,
  Globe,
  Video,
  ExternalLink,
  Clock,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCMS } from "@/context/CMSContext";
import { parseMarketingTags } from "@/lib/metaPixel";
import SessionVideoPlayerModal from "./SessionVideoPlayerModal";

const SOURCE_BADGES = {
  META: {
    label: "Meta Ads",
    cls: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30",
    bar: "bg-blue-600",
  },
  TIKTOK: {
    label: "TikTok Ads",
    cls: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-500/15 dark:text-pink-300 dark:border-pink-500/30",
    bar: "bg-pink-600",
  },
  GOOGLE: {
    label: "Google",
    cls: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    bar: "bg-amber-500",
  },
  WHATSAPP: {
    label: "WhatsApp",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    bar: "bg-emerald-600",
  },
  DIRECT: {
    label: "Direct / Organic",
    cls: "bg-stone-100 text-stone-700 border-stone-200 dark:bg-white/10 dark:text-stone-300 dark:border-white/15",
    bar: "bg-stone-600",
  },
  OTHER: {
    label: "Referral / Other",
    cls: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30",
    bar: "bg-purple-600",
  },
};

const EVENT_LABELS = {
  PAGE_VIEW: { label: "Page View", cls: "bg-stone-100 text-stone-700 dark:bg-white/10 dark:text-stone-300" },
  VIEW_CONTENT: { label: "Viewed Product", cls: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300" },
  ADD_TO_CART: { label: "Added to Cart", cls: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300" },
  INITIATE_CHECKOUT: { label: "Checkout", cls: "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300" },
  PURCHASE: { label: "Order Placed", cls: "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300" },
};

function SourceBadge({ source }) {
  const meta = SOURCE_BADGES[source] || SOURCE_BADGES.DIRECT;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.cls}`}>
      {meta.label}
    </span>
  );
}

function DeviceIcon({ deviceType }) {
  if (deviceType === "DESKTOP") return <Monitor className="w-3.5 h-3.5 text-[#6E6D68]" />;
  if (deviceType === "TABLET") return <Tablet className="w-3.5 h-3.5 text-[#6E6D68]" />;
  return <Smartphone className="w-3.5 h-3.5 text-[#6E6D68]" />;
}

export default function LiveAnalyticsManager({ onNavigateTab }) {
  const { siteSettings } = useCMS();
  const marketingTags = parseMarketingTags(siteSettings?.marketingTagsJson);
  const clarityProjectId = String(marketingTags?.clarityProjectId || "").trim();

  const [range, setRange] = useState("today");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [liveActive, setLiveActive] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [replaySession, setReplaySession] = useState(null);

  const loadAnalytics = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(`/api/analytics?range=${range}`, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setData(json);
        setLastUpdated(new Date());
      }
    } catch {
      // Keep last known snapshot on transient poll glitch
    } finally {
      if (!silent) setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadAnalytics(false);
  }, [loadAnalytics]);

  useEffect(() => {
    if (!liveActive) return;
    const timer = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        loadAnalytics(true);
      }
    }, 10000);
    return () => clearInterval(timer);
  }, [liveActive, loadAnalytics]);

  const rt = data?.realtime || { activeNow: 0, sessions: [] };
  const s = data?.summary || {};
  const channels = data?.channels || [];
  const devices = data?.devices || { MOBILE: 0, DESKTOP: 0, TABLET: 0 };
  const totalDevices = Math.max(1, devices.MOBILE + devices.DESKTOP + devices.TABLET);
  const hourly = data?.hourly || [];
  const maxHourlyVisitors = Math.max(1, ...hourly.map((h) => Number(h.visitors || 0)));
  const journeys = data?.sessionJourneys || [];
  const activeJourney = journeys.find((j) => j.sessionId === selectedSessionId) || journeys[0] || null;

  const funnelSteps = [
    { label: "Visitors", count: s.visitors || 0, color: "bg-stone-800 dark:bg-stone-200" },
    { label: "Product Views", count: s.productViewSessions || 0, color: "bg-sky-600" },
    { label: "Add to Cart", count: s.addToCartSessions || 0, color: "bg-amber-500" },
    { label: "Checkout", count: s.checkoutSessions || 0, color: "bg-indigo-600" },
    { label: "Orders", count: s.ordersCount || 0, color: "bg-emerald-600" },
  ];
  const funnelMax = Math.max(1, funnelSteps[0].count);

  if (loading && !data) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-20 rounded-3xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10" />
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10" />
          ))}
        </div>
        <div className="h-64 rounded-3xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Live Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-[#16181D] p-5 rounded-3xl border border-[#E6E2D8] dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              <span className={`w-2 h-2 rounded-full bg-emerald-500 ${liveActive ? "animate-ping" : ""}`} />
              <span>{liveActive ? "LIVE • 10s AUTO-SYNC" : "PAUSED"}</span>
            </span>
            {lastUpdated && (
              <span className="text-[11px] text-[#6E6D68]">
                Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
              </span>
            )}
          </div>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold mt-1.5">
            Real-Time Visitors, Funnel & Meta / TikTok Attribution
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex bg-[#FAF9F6] dark:bg-white/5 p-1 rounded-full border border-[#E6E2D8] dark:border-white/10 text-xs">
            {[
              { id: "today", label: "Today" },
              { id: "24h", label: "24 Hours" },
              { id: "7d", label: "7 Days" },
              { id: "30d", label: "30 Days" },
            ].map((opt) => (
              <button
                key={opt.id}
                onClick={() => setRange(opt.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                  range === opt.id
                    ? "bg-brand-primary text-white"
                    : "text-[#6E6D68] hover:text-[#0C0D10] dark:hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLiveActive((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 text-xs font-semibold hover:border-brand-primary"
          >
            {liveActive ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{liveActive ? "Pause" : "Resume"}</span>
          </button>

          <button
            onClick={() => loadAnalytics(false)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold hover:opacity-90"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Primary Live KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-emerald-50/70 dark:bg-emerald-500/10 rounded-2xl p-4 border border-emerald-200 dark:border-emerald-500/30">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
            <span>Active Right Now</span>
            <Activity className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-editorial text-3xl font-bold mt-2 text-emerald-900 dark:text-white">
            {rt.activeNow || 0}
          </div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300/80 block mt-1">
            Last 5 minutes on site
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-4 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Unique Visitors</span>
            <Users className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{s.visitors || 0}</div>
          <span className="text-[10px] text-[#6E6D68] block mt-1">{s.totalPageViews || 0} total page views</span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-4 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Product Views</span>
            <Eye className="w-4 h-4 text-sky-600" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{s.productViewSessions || 0}</div>
          <span className="text-[10px] text-[#6E6D68] block mt-1">
            {s.visitors ? `${Math.round(((s.productViewSessions || 0) / s.visitors) * 100)}% of visitors` : "0% of visitors"}
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-4 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Added to Cart</span>
            <ShoppingCart className="w-4 h-4 text-amber-500" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{s.addToCartSessions || 0}</div>
          <span className="text-[10px] text-[#6E6D68] block mt-1">
            {s.productViewSessions ? `${Math.round(((s.addToCartSessions || 0) / s.productViewSessions) * 100)}% of viewers` : "0% of viewers"}
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-4 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Checkout Reached</span>
            <CreditCard className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{s.checkoutSessions || 0}</div>
          <span className="text-[10px] text-[#6E6D68] block mt-1">
            {s.addToCartSessions ? `${Math.round(((s.checkoutSessions || 0) / s.addToCartSessions) * 100)}% of carts` : "0% of carts"}
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-4 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Orders & Conv.</span>
            <ShoppingBag className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">
            {s.ordersCount || 0}{" "}
            <span className="text-xs font-sans font-semibold text-emerald-600">({s.conversionRate || 0}%)</span>
          </div>
          <span className="text-[10px] text-[#6E6D68] block mt-1">{formatPrice(s.revenue || 0)} revenue</span>
        </div>
      </div>

      {/* Meta vs TikTok vs Direct Ad Attribution Comparison */}
      <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
              AD ATTRIBUTION & CHANNEL RATIO
            </span>
            <h3 className="font-editorial text-lg font-bold">
              Meta Ads vs TikTok Ads vs Direct Breakdown
            </h3>
          </div>
          {onNavigateTab && (
            <button
              onClick={() => onNavigateTab("orders")}
              className="text-xs font-semibold text-brand-accent hover:underline inline-flex items-center gap-1"
            >
              <span>Filter Orders by Source</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F6] dark:bg-white/5 border-y border-[#E6E2D8] dark:border-white/10 text-[10px] uppercase text-[#6E6D68]">
              <tr>
                <th className="px-4 py-3">Traffic Source</th>
                <th className="px-4 py-3">Visitors</th>
                <th className="px-4 py-3">Product Views</th>
                <th className="px-4 py-3">Add to Cart</th>
                <th className="px-4 py-3">Checkout</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Order Share</th>
                <th className="px-4 py-3">Conv. Rate</th>
                <th className="px-4 py-3 text-right">Sales Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D8]/60 dark:divide-white/5">
              {channels.map((ch) => {
                const badge = SOURCE_BADGES[ch.source] || SOURCE_BADGES.DIRECT;
                return (
                  <tr key={ch.source} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <SourceBadge source={ch.source} />
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      {ch.visitors}{" "}
                      <span className="text-[10px] text-[#6E6D68] font-normal">({ch.visitorSharePercent}%)</span>
                    </td>
                    <td className="px-4 py-3">{ch.productViews}</td>
                    <td className="px-4 py-3">{ch.addToCarts}</td>
                    <td className="px-4 py-3">{ch.checkouts}</td>
                    <td className="px-4 py-3 font-bold text-emerald-700 dark:text-emerald-400">{ch.orders}</td>
                    <td className="px-4 py-3 w-36">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-stone-100 dark:bg-white/10 overflow-hidden">
                          <div className={`h-full rounded-full ${badge.bar}`} style={{ width: `${Math.min(100, ch.orderSharePercent)}%` }} />
                        </div>
                        <span className="text-[10px] font-semibold w-9 text-right">{ch.orderSharePercent}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-semibold">{ch.conversionRate}%</td>
                    <td className="px-4 py-3 text-right font-bold">{formatPrice(ch.revenue)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Funnel + Hourly Traffic + Devices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Live Conversion Funnel */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-base font-bold">Conversion Funnel</h3>
            <TrendingUp className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="space-y-3">
            {funnelSteps.map((step) => {
              const pct = Math.round((step.count / funnelMax) * 100);
              return (
                <div key={step.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold">{step.label}</span>
                    <span className="font-bold">
                      {step.count} <span className="text-[10px] text-[#6E6D68] font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-[#FAF9F6] dark:bg-white/5 overflow-hidden">
                    <div className={`h-full rounded-full transition-all ${step.color}`} style={{ width: `${Math.max(step.count > 0 ? 4 : 0, pct)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Last 12 Hours Traffic vs Orders */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-base font-bold">Hourly Pulse (Last 12h)</h3>
            <span className="text-[10px] text-[#6E6D68]">Visitors & Orders</span>
          </div>
          <div className="h-44 flex items-end gap-1.5 pt-4">
            {hourly.map((h) => {
              const pct = Math.max(6, Math.round((Number(h.visitors || 0) / maxHourlyVisitors) * 100));
              return (
                <div key={h.label} className="flex-1 flex flex-col items-center gap-1 group">
                  <div className="text-[9px] font-bold text-emerald-600 h-3">
                    {h.orders > 0 ? `${h.orders}` : ""}
                  </div>
                  <div className="w-full flex items-end justify-center h-28 bg-[#FAF9F6] dark:bg-white/5 rounded-lg p-0.5">
                    <div
                      className="w-full rounded-md bg-brand-primary/85 dark:bg-brand-accentBright/85 group-hover:bg-brand-accent transition-all"
                      style={{ height: `${h.visitors > 0 ? pct : 3}%` }}
                      title={`${h.label}: ${h.visitors} visitors, ${h.orders} orders`}
                    />
                  </div>
                  <span className="text-[9px] text-[#6E6D68]">{h.label.slice(0, 2)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Device & Top Products */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-base font-bold">Devices & Hot Products</h3>
            <Globe className="w-4 h-4 text-brand-accent" />
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {[
              { label: "Mobile", count: devices.MOBILE, icon: Smartphone },
              { label: "Desktop", count: devices.DESKTOP, icon: Monitor },
              { label: "Tablet", count: devices.TABLET, icon: Tablet },
            ].map((d) => {
              const Icon = d.icon;
              return (
                <div key={d.label} className="p-2.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8]/70 dark:border-white/10">
                  <Icon className="w-4 h-4 mx-auto text-brand-accent mb-1" />
                  <div className="font-bold">{Math.round((d.count / totalDevices) * 100)}%</div>
                  <div className="text-[10px] text-[#6E6D68]">{d.label} ({d.count})</div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2 pt-1">
            <div className="text-[10px] font-bold uppercase text-[#6E6D68]">Top Viewed Products</div>
            {(data?.topProducts || []).length === 0 ? (
              <p className="text-xs text-[#6E6D68]">No product views recorded in this range yet.</p>
            ) : (
              (data?.topProducts || []).slice(0, 4).map((p, idx) => (
                <div key={idx} className="flex items-center justify-between text-xs py-1 border-b border-[#E6E2D8]/40 dark:border-white/5 last:border-0">
                  <span className="font-medium truncate pr-2">{p.productName}</span>
                  <span className="shrink-0 text-[10px] font-bold text-[#6E6D68]">
                    {p.views} views • <span className="text-amber-600">{p.addToCarts} cart</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Live Active Visitors + Live Event Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Visitors Table */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-editorial text-base font-bold">Active Visitors Right Now ({rt.activeNow || 0})</h3>
              <p className="text-[11px] text-[#6E6D68]">Live sessions active in the last 5 minutes</p>
            </div>
          </div>

          {rt.sessions.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6E6D68]">
              No active storefront visitors in the last 5 minutes. Open bikribazar.com in another tab to see live tracking!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {rt.sessions.map((sess) => (
                <div
                  key={sess.sessionId}
                  className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8]/60 dark:border-white/10 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <SourceBadge source={sess.source} />
                      <DeviceIcon deviceType={sess.deviceType} />
                      <span className="font-mono text-[11px] font-semibold truncate max-w-[200px]">
                        {sess.currentPath}
                      </span>
                    </div>
                    {sess.lastProductName && (
                      <div className="text-[10px] text-[#6E6D68] truncate">
                        Product: <strong className="text-[#0C0D10] dark:text-white">{sess.lastProductName}</strong>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {sess.hasViewedProduct && (
                        <span className="px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 text-[9px] font-bold">Viewed</span>
                      )}
                      {sess.hasAddedToCart && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-700 text-[9px] font-bold">In Cart</span>
                      )}
                      {sess.hasInitiatedCheckout && (
                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[9px] font-bold">Checkout</span>
                      )}
                      {sess.hasOrdered && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[9px] font-bold">Ordered</span>
                      )}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] font-bold text-emerald-600">{sess.secondsAgo}s ago</div>
                    <div className="text-[10px] text-[#6E6D68]">{sess.pageViews} views</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Real-Time Event Feed */}
        <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div>
            <h3 className="font-editorial text-base font-bold">Live Activity Stream</h3>
            <p className="text-[11px] text-[#6E6D68]">Most recent views, cart actions, checkouts & orders</p>
          </div>

          {(data?.recentEvents || []).length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6E6D68]">No activity events recorded yet.</div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {(data?.recentEvents || []).map((ev) => {
                const badge = EVENT_LABELS[ev.eventType] || EVENT_LABELS.PAGE_VIEW;
                return (
                  <div
                    key={ev.id}
                    className="p-2.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8]/50 dark:border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0 flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <SourceBadge source={ev.source} />
                      <span className="truncate text-[11px] font-medium">
                        {ev.productName || ev.path}
                      </span>
                    </div>
                    <div className="shrink-0 text-right">
                      {ev.value ? (
                        <div className="font-bold text-[11px] text-emerald-700 dark:text-emerald-400">
                          {formatPrice(ev.value)}
                        </div>
                      ) : null}
                      <div className="text-[10px] text-[#6E6D68]">
                        {new Date(ev.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Customer Video Replay (Built-In In-Admin Player + Microsoft Clarity External HD) */}
      <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6E2D8]/70 dark:border-white/10">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FB5300]/10 text-[#FB5300] flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-editorial text-base font-bold flex flex-wrap items-center gap-2">
                <span>Customer Video Session Replay</span>
                <span className="px-2 py-0.5 rounded-full bg-[#FB5300]/15 text-[#FB5300] text-[10px] font-bold">
                  Built-In Player Ready
                </span>
                {clarityProjectId ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                    Clarity ID: {clarityProjectId}
                  </span>
                ) : null}
              </h3>
              <p className="text-[11px] text-[#6E6D68] mt-0.5">
                Click <strong>Play Video</strong> on any session below to watch cursor, scroll &amp; click replay directly here — or open Microsoft Clarity in a new tab for cloud recordings &amp; heatmaps.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeJourney && (
              <button
                type="button"
                onClick={() => setReplaySession(activeJourney)}
                className="px-4 py-2 rounded-full bg-[#FB5300] hover:bg-[#D64700] text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Play Selected Session</span>
              </button>
            )}
            {clarityProjectId && (
              <a
                href={`https://clarity.microsoft.com/projects/view/${encodeURIComponent(clarityProjectId)}/recordings`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 hover:border-black text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <span>Open Clarity Cloud</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab("marketing")}
                className="px-3.5 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 hover:border-black text-xs font-semibold transition-colors"
              >
                {clarityProjectId ? "Manage Clarity ID" : "Link Clarity ID"}
              </button>
            )}
          </div>
        </div>

        {/* Built-in Visitor Session Journey Inspector */}
        {journeys.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#6E6D68]">
            No visitor session journeys recorded in this range yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-2 max-h-80 overflow-y-auto pr-1">
              {journeys.map((j) => {
                const active = activeJourney?.sessionId === j.sessionId;
                return (
                  <div
                    key={j.sessionId}
                    onClick={() => setSelectedSessionId(j.sessionId)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setSelectedSessionId(j.sessionId)}
                    className={`w-full text-left p-3 rounded-2xl border transition-all text-xs cursor-pointer ${
                      active
                        ? "border-[#FB5300] bg-[#FFF7F3] dark:bg-[#FB5300]/10 shadow-xs"
                        : "border-[#E6E2D8]/70 dark:border-white/10 bg-[#FAF9F6] dark:bg-white/5 hover:border-black/30"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <SourceBadge source={j.source} />
                        <DeviceIcon deviceType={j.deviceType} />
                        <span className="font-mono text-[10px] text-[#6E6D68]">
                          #{j.sessionId.slice(-6)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedSessionId(j.sessionId);
                          setReplaySession(j);
                        }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 transition-colors ${
                          j.hasVideoReplay
                            ? "bg-[#FB5300] hover:bg-[#D64700] text-white"
                            : "bg-stone-200 dark:bg-white/10 text-[#3f4045] hover:bg-black hover:text-white"
                        }`}
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>{j.hasVideoReplay ? "Play Video" : "Inspect"}</span>
                      </button>
                    </div>
                    <div className="mt-1.5 font-medium truncate text-[#0C0D10] dark:text-white">
                      {j.lastProductName || j.currentPath}
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[10px] text-[#6E6D68]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {j.durationSec >= 60
                          ? `${Math.floor(j.durationSec / 60)}m ${j.durationSec % 60}s`
                          : `${j.durationSec}s`}{" "}
                        • {j.steps?.length || j.pageViews} actions
                      </span>
                      {j.hasOrdered ? (
                        <span className="font-bold text-emerald-600">Ordered</span>
                      ) : j.hasInitiatedCheckout ? (
                        <span className="font-bold text-indigo-600">Reached Checkout</span>
                      ) : j.hasAddedToCart ? (
                        <span className="font-bold text-amber-600">Added to Cart</span>
                      ) : (
                        <span>Browsing</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7 bg-[#FAF9F6] dark:bg-white/5 rounded-2xl border border-[#E6E2D8]/80 dark:border-white/10 p-4 space-y-3 max-h-80 overflow-y-auto">
              {activeJourney ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E6E2D8]/70 dark:border-white/10 text-xs">
                    <div className="flex items-center gap-2 flex-wrap">
                      <SourceBadge source={activeJourney.source} />
                      <span className="font-bold text-[#0C0D10] dark:text-white">
                        Session #{activeJourney.sessionId.slice(-6)}
                      </span>
                      <span className="text-[11px] text-[#6E6D68]">
                        Landed: <code className="font-mono">{activeJourney.landingPath}</code>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-[#6E6D68]">
                        {new Date(activeJourney.startedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <button
                        type="button"
                        onClick={() => setReplaySession(activeJourney)}
                        className="px-2.5 py-1 rounded-full bg-[#FB5300] hover:bg-[#D64700] text-white text-[10px] font-bold inline-flex items-center gap-1"
                      >
                        <Play className="w-2.5 h-2.5 fill-white" />
                        <span>Play Video</span>
                      </button>
                    </div>
                  </div>

                  {(!activeJourney.steps || activeJourney.steps.length === 0) ? (
                    <p className="text-xs text-[#6E6D68] py-4 text-center">
                      Landing page visit recorded ({activeJourney.landingPath}). No additional clicks yet.
                    </p>
                  ) : (
                    <ol className="space-y-2.5">
                      {activeJourney.steps.map((st, idx) => {
                        const badge = EVENT_LABELS[st.eventType] || EVENT_LABELS.PAGE_VIEW;
                        return (
                          <li key={st.id || idx} className="flex items-start justify-between gap-3 text-xs">
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span className="w-5 h-5 rounded-full bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/15 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badge.cls}`}>
                                    {badge.label}
                                  </span>
                                  <span className="font-mono text-[11px] text-[#6E6D68] truncate">
                                    {st.path}
                                  </span>
                                </div>
                                {st.productName && (
                                  <div className="text-[11px] font-semibold text-[#0C0D10] dark:text-white mt-0.5 truncate">
                                    {st.productName}
                                    {st.value ? ` (${formatPrice(st.value)})` : ""}
                                  </div>
                                )}
                              </div>
                            </div>
                            <span className="text-[10px] font-mono text-[#6E6D68] shrink-0">
                              {new Date(st.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                            </span>
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </>
              ) : null}
            </div>
          </div>
        )}
      </div>

      {replaySession && (
        <SessionVideoPlayerModal
          session={replaySession}
          onClose={() => setReplaySession(null)}
        />
      )}
    </div>
  );
}
