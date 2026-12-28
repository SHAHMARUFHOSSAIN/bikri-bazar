"use client";

import { useState, useEffect } from "react";
import { Check, Activity, ShieldCheck, Globe } from "lucide-react";
import { parseMarketingTags } from "@/lib/metaPixel";
import { useCMS } from "@/context/CMSContext";

export default function MarketingPixelCard({ onToast }) {
  const { refreshCMS } = useCMS();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tags, setTags] = useState({
    metaPixelId: "",
    metaCapiToken: "",
    metaTestEventCode: "",
    fbDomainVerification: "",
    ga4MeasurementId: "",
    clarityProjectId: "",
    tiktokPixelId: "",
    tiktokAccessToken: "",
    tiktokTestEventCode: "",
  });

  useEffect(() => {
    fetch("/api/cms", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.siteSettings?.marketingTagsJson) {
          const parsed = parseMarketingTags(d.siteSettings.marketingTagsJson);
          setTags({
            metaPixelId: parsed.metaPixelId || "",
            metaCapiToken: parsed.metaCapiToken || "",
            metaTestEventCode: parsed.metaTestEventCode || "",
            fbDomainVerification: parsed.fbDomainVerification || "",
            ga4MeasurementId: parsed.ga4MeasurementId || "",
            clarityProjectId: parsed.clarityProjectId || "",
            tiktokPixelId: parsed.tiktokPixelId || "",
            tiktokAccessToken: parsed.tiktokAccessToken || "",
            tiktokTestEventCode: parsed.tiktokTestEventCode || "",
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleaned = {
        metaPixelId: tags.metaPixelId.trim(),
        metaCapiToken: tags.metaCapiToken.trim(),
        metaTestEventCode: tags.metaTestEventCode.trim(),
        fbDomainVerification: tags.fbDomainVerification.trim(),
        ga4MeasurementId: tags.ga4MeasurementId.trim(),
        clarityProjectId: tags.clarityProjectId.trim(),
        tiktokPixelId: tags.tiktokPixelId.trim(),
        tiktokAccessToken: tags.tiktokAccessToken.trim(),
        tiktokTestEventCode: tags.tiktokTestEventCode.trim(),
      };
      const res = await fetch("/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          entity: "settings",
          data: { marketingTagsJson: JSON.stringify(cleaned) },
        }),
      });
      if (res.ok) {
        await refreshCMS?.();
        onToast?.("Meta, TikTok, GA4 & Clarity Replay settings saved to MySQL", "success");
      } else {
        const d = await res.json().catch(() => ({}));
        onToast?.(d.error || "Failed to save tracking settings", "error");
      }
    } catch {
      onToast?.("Network error while saving tracking settings", "error");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return null;

  return (
    <form
      onSubmit={handleSave}
      className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-5 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-editorial text-base font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-accent" />
            <span>Meta Pixel, TikTok Pixel, GA4 & Session Video Replay</span>
          </h3>
          <p className="text-[#6E6D68] mt-0.5">
            Automatically fires <code className="font-mono">PageView</code>,{" "}
            <code className="font-mono">ViewContent</code>,{" "}
            <code className="font-mono">AddToCart</code>,{" "}
            <code className="font-mono">InitiateCheckout</code>, and{" "}
            <code className="font-mono">Purchase / CompletePayment</code> (with server-side deduplication).
          </p>
        </div>
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-200 dark:border-emerald-800">
          <ShieldCheck className="w-3.5 h-3.5" />
          Catalog Feed: <code className="font-mono">/api/products/feed</code>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <div>
          <label className="font-semibold block mb-1">Meta Pixel / Dataset ID</label>
          <input
            type="text"
            placeholder="e.g. 1678600420478216"
            value={tags.metaPixelId}
            onChange={(e) => setTags({ ...tags, metaPixelId: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div>
          <label className="font-semibold block mb-1">
            Facebook Domain Verification Code{" "}
            <span className="font-normal text-[#6E6D68]">(Optional if DNS verified)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. abcd1234efgh5678ijkl"
            value={tags.fbDomainVerification}
            onChange={(e) => setTags({ ...tags, fbDomainVerification: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div className="md:col-span-2">
          <label className="font-semibold block mb-1">
            Meta Conversions API (CAPI) Access Token{" "}
            <span className="font-normal text-[#6E6D68]">(Server-side only — never exposed publicly)</span>
          </label>
          <input
            type="password"
            placeholder="EAAG..."
            value={tags.metaCapiToken}
            onChange={(e) => setTags({ ...tags, metaCapiToken: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div>
          <label className="font-semibold block mb-1">
            Meta Test Event Code{" "}
            <span className="font-normal text-[#6E6D68]">(Clear after testing)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. TEST12345"
            value={tags.metaTestEventCode}
            onChange={(e) => setTags({ ...tags, metaTestEventCode: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div>
          <label className="font-semibold block mb-1 flex items-center gap-1">
            <Globe className="w-3.5 h-3.5 text-brand-accent" />
            <span>Google Analytics 4 Measurement ID</span>
          </label>
          <input
            type="text"
            placeholder="e.g. G-XXXXXXXXXX"
            value={tags.ga4MeasurementId}
            onChange={(e) => setTags({ ...tags, ga4MeasurementId: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div className="md:col-span-2 p-4 rounded-2xl bg-[#FFF7F3] dark:bg-white/5 border border-[#FB5300]/30 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="font-bold text-[#111111] dark:text-white flex items-center gap-1.5">
              <span>Microsoft Clarity Project ID</span>
              <span className="px-2 py-0.5 rounded-full bg-[#FB5300] text-white text-[10px] font-bold">
                FREE HD VIDEO REPLAY
              </span>
            </label>
            <a
              href="https://clarity.microsoft.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold text-[#FB5300] hover:underline"
            >
              Get Free Clarity Project ID →
            </a>
          </div>
          <input
            type="text"
            placeholder="e.g. q2x8abc123 (from clarity.microsoft.com → Settings → Overview)"
            value={tags.clarityProjectId}
            onChange={(e) => setTags({ ...tags, clarityProjectId: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#FB5300]/40 bg-white dark:bg-[#16181D] font-mono"
          />
          <p className="text-[11px] text-[#6E6D68]">
            Paste your Clarity ID once to record unlimited HD screen-replay videos &amp; click heatmaps of customer visits without slowing down your VPS.
          </p>
        </div>
      </div>

      {/* TikTok Ads Pixel & Events API Section */}
      <div className="pt-4 border-t space-y-3">
        <div>
          <h4 className="font-bold text-sm text-[#0C0D10] dark:text-white">
            TikTok Ads Pixel & Events API (CompletePayment Tracking)
          </h4>
          <p className="text-[11px] text-[#6E6D68]">
            Paste your TikTok Pixel ID & optional Events API token from TikTok Ads Manager → Tools → Events → Web Events.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div>
            <label className="font-semibold block mb-1">TikTok Pixel ID</label>
            <input
              type="text"
              placeholder="e.g. CXXXXXXXXXXXXXXX"
              value={tags.tiktokPixelId}
              onChange={(e) => setTags({ ...tags, tiktokPixelId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">
              TikTok Events API Token <span className="font-normal text-[#6E6D68]">(Optional CAPI)</span>
            </label>
            <input
              type="password"
              placeholder="TikTok Access Token"
              value={tags.tiktokAccessToken}
              onChange={(e) => setTags({ ...tags, tiktokAccessToken: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">
              TikTok Test Event Code <span className="font-normal text-[#6E6D68]">(Clear after testing)</span>
            </label>
            <input
              type="text"
              placeholder="e.g. TEST9988"
              value={tags.tiktokTestEventCode}
              onChange={(e) => setTags({ ...tags, tiktokTestEventCode: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
        <span className="text-[11px] text-[#6E6D68]">
          Note: Remember to clear Test Event Codes once Meta & TikTok test events verify cleanly.
        </span>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <Check className="w-4 h-4 text-brand-accentBright" />
          <span>{saving ? "Saving..." : "Save All Pixel & API Settings"}</span>
        </button>
      </div>
    </form>
  );
}
