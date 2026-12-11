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
        onToast?.("Meta Pixel & Tracking settings saved to MySQL", "success");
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
      className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-4 text-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-editorial text-base font-bold flex items-center gap-2">
            <Activity className="w-4 h-4 text-brand-accent" />
            <span>Meta (Facebook) Pixel, Conversions API & Domain Verification</span>
          </h3>
          <p className="text-[#6E6D68] mt-0.5">
            Automatically fires <code className="font-mono">PageView</code>,{" "}
            <code className="font-mono">ViewContent</code>,{" "}
            <code className="font-mono">AddToCart</code>,{" "}
            <code className="font-mono">InitiateCheckout</code>, and{" "}
            <code className="font-mono">Purchase</code> (with server-side CAPI deduplication).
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
            placeholder="e.g. 123456789012345"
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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
        <span className="text-[11px] text-[#6E6D68]">
          Note: For instant FB domain check on SSR HTML, you can also set{" "}
          <code className="font-mono">NEXT_PUBLIC_FB_DOMAIN_VERIFICATION</code> in{" "}
          <code className="font-mono">.env</code> or verify via DNS TXT.
        </span>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
        >
          <Check className="w-4 h-4 text-brand-accentBright" />
          <span>{saving ? "Saving..." : "Save Pixel & CAPI Settings"}</span>
        </button>
      </div>
    </form>
  );
}
