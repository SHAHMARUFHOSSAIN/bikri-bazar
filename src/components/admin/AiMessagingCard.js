"use client";

import { useState, useEffect } from "react";
import { Bot, MessageCircle, Save, CheckCircle2, Copy, Check } from "lucide-react";

export default function AiMessagingCard({ onToast }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [testMsg, setTestMsg] = useState("আসসালামু আলাইকুম, LED হেডলাইটের দাম কত?");
  const [testingAi, setTestingAi] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [form, setForm] = useState({
    enabled: true,
    provider: "gemini",
    model: "gemini-2.5-flash",
    aiApiKey: "",
    salesPersona: "",
    autoReplyMessenger: false,
    autoReplyWhatsapp: false,
    fbVerifyToken: "bikribazar_verify_2026",
    fbPageAccessToken: "",
    waPhoneNumberId: "",
    waAccessToken: "",
    hasAiApiKey: false,
    hasFbPageToken: false,
    hasWaAccessToken: false,
  });

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/webhooks/meta-chat`
      : "https://bikribazar.com/api/webhooks/meta-chat";

  useEffect(() => {
    fetch("/api/chat", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.config) {
          setForm((prev) => ({
            ...prev,
            ...d.config,
            aiApiKey: "",
            fbPageAccessToken: "",
            waAccessToken: "",
          }));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveConfig = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/chat", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.config) {
        setForm((prev) => ({
          ...prev,
          ...json.config,
          aiApiKey: "",
          fbPageAccessToken: "",
          waAccessToken: "",
        }));
        onToast?.("AI Sales Agent & WhatsApp/Messenger settings saved!", "success");
      } else {
        onToast?.(json.error || "Failed to save AI Sales Agent settings", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border text-xs text-[#6E6D68]">
        Loading AI Sales Agent & WhatsApp/Messenger integration...
      </div>
    );
  }

  return (
    <form
      onSubmit={saveConfig}
      className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border border-[#E6E2D8] dark:border-white/10 space-y-5 text-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E2D8] dark:border-white/10">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
            24/7 AI SALES CLOSER • WEBSITE + WHATSAPP + MESSENGER
          </span>
          <h3 className="font-editorial text-lg font-bold flex items-center gap-2">
            <Bot className="w-5 h-5 text-brand-accent" />
            <span>AI Sales Agent, WhatsApp Cloud & Messenger Auto-Reply</span>
          </h3>
          <p className="text-[11px] text-[#6E6D68] mt-0.5">
            Answers customer questions from your live MySQL product catalog & prices and shares direct checkout links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
              form.hasAiApiKey
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-sky-50 text-sky-700 border-sky-200"
            }`}
          >
            {form.hasAiApiKey ? `AI Active (${form.provider.toUpperCase()})` : "Catalog Smart Mode (No API Key Needed)"}
          </span>
        </div>
      </div>

      {/* AI Brain Setup */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <div>
          <label className="font-semibold block mb-1">AI Provider (Optional for full LLM chat)</label>
          <select
            value={form.provider}
            onChange={(e) => {
              const p = e.target.value;
              setForm({
                ...form,
                provider: p,
                model: p === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini",
              });
            }}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-semibold"
          >
            <option value="gemini">Google Gemini (gemini-2.5-flash)</option>
            <option value="openai">OpenAI (ChatGPT gpt-4o-mini)</option>
          </select>
        </div>

        <div>
          <label className="font-semibold block mb-1">Model Name</label>
          <input
            type="text"
            value={form.model}
            onChange={(e) => setForm({ ...form, model: e.target.value })}
            placeholder="gemini-2.5-flash or gpt-4o-mini"
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>

        <div>
          <label className="font-semibold block mb-1">
            AI API Key{" "}
            {form.hasAiApiKey && <span className="text-emerald-600 font-normal">(Saved)</span>}
          </label>
          <input
            type="password"
            value={form.aiApiKey}
            onChange={(e) => setForm({ ...form, aiApiKey: e.target.value })}
            placeholder={form.hasAiApiKey ? "•••••••••••• (saved)" : "Paste Gemini AIza... or OpenAI sk-..."}
            className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
          />
        </div>
      </div>

      <div>
        <label className="font-semibold block mb-1">AI Sales Instructions / Persona</label>
        <textarea
          rows={2}
          value={form.salesPersona}
          onChange={(e) => setForm({ ...form, salesPersona: e.target.value })}
          placeholder="Instructions for how the AI speaks to buyers and closes sales..."
          className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5"
        />
      </div>

      {/* Live AI Brain Test Box */}
      <div className="p-3.5 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={testMsg}
            onChange={(e) => setTestMsg(e.target.value)}
            placeholder="Test what the AI replies to a customer..."
            className="flex-1 min-w-[200px] px-3 py-2 rounded-xl border bg-white dark:bg-[#16181D] text-xs"
          />
          <button
            type="button"
            disabled={testingAi}
            onClick={async () => {
              setTestingAi(true);
              setTestResult(null);
              try {
                const res = await fetch("/api/chat", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ message: testMsg, lang: "bn", testMode: true }),
                });
                const d = await res.json().catch(() => ({}));
                setTestResult(d);
              } finally {
                setTestingAi(false);
              }
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold disabled:opacity-60"
          >
            {testingAi ? "Testing..." : "Test AI Reply"}
          </button>
        </div>
        {testResult && (
          <div className="p-2.5 rounded-xl bg-white dark:bg-[#16181D] border text-xs space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  testResult.poweredBy === "gemini" || testResult.poweredBy === "openai"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {testResult.poweredBy === "gemini" || testResult.poweredBy === "openai"
                  ? `LIVE AI: ${testResult.poweredBy.toUpperCase()} (${testResult.modelUsed || ""})`
                  : `FALLBACK: ${testResult.aiError || "No live LLM response"}`}
              </span>
            </div>
            <p className="text-[#0C0D10] dark:text-white whitespace-pre-line">{testResult.reply}</p>
          </div>
        )}
      </div>

      {/* Meta Messenger & WhatsApp Cloud Webhook */}
      <div className="pt-4 border-t border-[#E6E2D8] dark:border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="font-bold text-sm flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>WhatsApp Cloud API & Facebook Messenger Auto-Reply Webhook</span>
            </h4>
            <p className="text-[11px] text-[#6E6D68]">
              Set this Callback URL inside Meta App Dashboard → Messenger / WhatsApp Webhooks to auto-reply 24/7.
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(webhookUrl);
                setCopiedWebhook(true);
                setTimeout(() => setCopiedWebhook(false), 1800);
              } catch {}
            }}
            className="px-3 py-1.5 rounded-full border bg-[#FAF9F6] dark:bg-white/5 font-mono text-[11px] inline-flex items-center gap-1.5"
          >
            {copiedWebhook ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{webhookUrl}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div>
            <label className="font-semibold block mb-1">Webhook Verify Token</label>
            <input
              type="text"
              value={form.fbVerifyToken}
              onChange={(e) => setForm({ ...form, fbVerifyToken: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">
              FB Page Access Token{" "}
              {form.hasFbPageToken && <span className="text-emerald-600 font-normal">(Saved)</span>}
            </label>
            <input
              type="password"
              value={form.fbPageAccessToken}
              onChange={(e) => setForm({ ...form, fbPageAccessToken: e.target.value })}
              placeholder={form.hasFbPageToken ? "•••••••• (saved)" : "EAAG... (Messenger)"}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">WhatsApp Phone Number ID</label>
            <input
              type="text"
              value={form.waPhoneNumberId}
              onChange={(e) => setForm({ ...form, waPhoneNumberId: e.target.value })}
              placeholder="e.g. 123456789012345"
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">
              WhatsApp Cloud Token{" "}
              {form.hasWaAccessToken && <span className="text-emerald-600 font-normal">(Saved)</span>}
            </label>
            <input
              type="password"
              value={form.waAccessToken}
              onChange={(e) => setForm({ ...form, waAccessToken: e.target.value })}
              placeholder={form.hasWaAccessToken ? "•••••••• (saved)" : "EAAG... (WhatsApp Cloud)"}
              className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 pt-1">
          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoReplyMessenger}
              onChange={(e) => setForm({ ...form, autoReplyMessenger: e.target.checked })}
            />
            <span>Enable Facebook Messenger Auto-Reply</span>
          </label>
          <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={form.autoReplyWhatsapp}
              onChange={(e) => setForm({ ...form, autoReplyWhatsapp: e.target.checked })}
            />
            <span>Enable WhatsApp Cloud API Auto-Reply</span>
          </label>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t">
        <span className="text-[11px] text-[#6E6D68] flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          <span>Website live AI chat bubble already uses your live catalog automatically.</span>
        </span>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
        >
          <Save className="w-3.5 h-3.5 text-brand-accentBright" />
          <span>{saving ? "Saving..." : "Save AI & Messaging Settings"}</span>
        </button>
      </div>
    </form>
  );
}
