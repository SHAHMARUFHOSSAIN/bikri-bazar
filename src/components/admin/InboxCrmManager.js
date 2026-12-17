"use client";

import { useState, useEffect, useRef } from "react";
import {
  MessageSquare,
  Search,
  RefreshCw,
  Send,
  Phone,
  Bot,
  PauseCircle,
  PlayCircle,
  CalendarClock,
  CheckCircle2,
  Package,
  Truck,
  Sparkles,
  User,
  ExternalLink,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { formatPrice, getWhatsAppUrl } from "@/lib/utils";

const CHANNEL_STYLE = {
  MESSENGER: { label: "Messenger", badge: "bg-blue-100 text-blue-700 border-blue-200" },
  WHATSAPP: { label: "WhatsApp", badge: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  WEB: { label: "Web Chat", badge: "bg-amber-100 text-amber-800 border-amber-200" },
};

const CRM_STAGES = [
  { value: "NEW_LEAD", label: "New Lead" },
  { value: "INTERESTED", label: "Interested / Asked Price" },
  { value: "FOLLOW_UP", label: "Follow-up Needed" },
  { value: "ORDERED", label: "Order Placed" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "REPEAT_VIP", label: "Repeat VIP" },
  { value: "COLD", label: "Not Interested / Cold" },
];

const QUALITY_OPTIONS = [
  { value: "VIP_GREAT", label: "VIP / Loyal" },
  { value: "GOOD", label: "Good Buyer" },
  { value: "PRICE_BARGAIN", label: "Price Sensitive" },
  { value: "FOLLOW_UP_NEEDED", label: "Needs Follow-up" },
  { value: "RETURN_RISK", label: "Cancel / Return Risk" },
];

const QUICK_TEMPLATES = [
  "ধন্যবাদ স্যার/ম্যাম! অর্ডার কনফার্ম করতে আপনার নাম, সম্পূর্ণ ঠিকানা ও মোবাইল নম্বর দিন।",
  "স্যার, আমাদের প্রোডাক্টটি স্টকে আছে। আজই অর্ডার করলে ২৪-৪৮ ঘণ্টায় ডেলিভারি পাবেন!",
  "আসসালামু আলাইকুম! আগে কথা হয়েছিল — প্রোডাক্টটি কি এখন পাঠিয়ে দেব?",
  "আপনার পার্সেলটি ডেলিভারির জন্য পাঠানো হয়েছে। রিসিভ করে জানাবেন প্লিজ।",
];

function formatShortTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

export default function InboxCrmManager({ onToast, onNavigateTab, initialThreadId = "" }) {
  const [threads, setThreads] = useState([]);
  const [stats, setStats] = useState({ totalThreads: 0, unreadTotal: 0, dueFollowUps: 0 });
  const [channel, setChannel] = useState("ALL");
  const [stageFilter, setStageFilter] = useState("ALL");
  const [followUpOnly, setFollowUpOnly] = useState(false);
  const [q, setQ] = useState("");
  const [selectedId, setSelectedId] = useState(initialThreadId || "");
  const [activeThread, setActiveThread] = useState(null);
  const [customerSummary, setCustomerSummary] = useState(null);
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [loading, setLoading] = useState(true);
  const [autoSync, setAutoSync] = useState(true);

  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [pauseOnReply, setPauseOnReply] = useState(true);

  const [crmForm, setCrmForm] = useState({
    customerName: "",
    customerPhone: "",
    crmStage: "NEW_LEAD",
    customerQuality: "GOOD",
    followUpAt: "",
    followUpNote: "",
  });

  const endRef = useRef(null);

  const loadInbox = async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    try {
      const params = new URLSearchParams();
      if (channel !== "ALL") params.set("channel", channel);
      if (stageFilter !== "ALL") params.set("crmStage", stageFilter);
      if (followUpOnly) params.set("followUpOnly", "true");
      if (q.trim()) params.set("q", q.trim());
      if (selectedId) params.set("threadId", selectedId);
      if (silent) params.set("markRead", "false");

      const res = await fetch(`/api/crm/inbox?${params.toString()}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setThreads(data.threads || []);
      setStats(data.stats || { totalThreads: 0, unreadTotal: 0, dueFollowUps: 0 });
      if (Array.isArray(data.catalogProducts)) setCatalogProducts(data.catalogProducts);

      if (data.activeThread) {
        setActiveThread(data.activeThread);
        setCustomerSummary(data.customerSummary || null);
        if (!silent) {
          setCrmForm({
            customerName: data.activeThread.customerName || "",
            customerPhone: data.activeThread.customerPhone || "",
            crmStage: data.activeThread.crmStage || "NEW_LEAD",
            customerQuality: data.activeThread.customerQuality || data.crmProfile?.quality || "GOOD",
            followUpAt: data.activeThread.followUpAt
              ? new Date(data.activeThread.followUpAt).toISOString().slice(0, 16)
              : "",
            followUpNote: data.activeThread.followUpNote || "",
          });
        }
      } else if (!selectedId && (data.threads || []).length > 0 && typeof window !== "undefined" && window.innerWidth >= 1024) {
        setSelectedId(data.threads[0].id);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  };

  useEffect(() => {
    if (initialThreadId) setSelectedId(initialThreadId);
  }, [initialThreadId]);

  useEffect(() => {
    loadInbox();
  }, [channel, stageFilter, followUpOnly, q, selectedId]);

  useEffect(() => {
    if (!autoSync) return;
    const t = setInterval(() => loadInbox({ silent: true }), 5000);
    return () => clearInterval(t);
  }, [autoSync, channel, stageFilter, followUpOnly, q, selectedId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages?.length]);

  const handleSendReply = async (e) => {
    e?.preventDefault();
    const text = replyText.trim();
    if (!text || !selectedId || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/crm/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: selectedId,
          message: text,
          pauseAi: pauseOnReply,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setReplyText("");
        onToast?.("Reply sent!", "success");
        await loadInbox({ silent: false });
      } else {
        onToast?.(json.error || "Failed to send reply", "error");
        await loadInbox({ silent: false });
      }
    } finally {
      setSending(false);
    }
  };

  const handleSendProductMedia = async () => {
    if (!selectedId || !selectedProductId || sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/crm/inbox", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          threadId: selectedId,
          productId: selectedProductId,
          pauseAi: pauseOnReply,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok) {
        setSelectedProductId("");
        onToast?.("Product Photo & Video sent!", "success");
        await loadInbox({ silent: false });
      } else {
        onToast?.(json.error || "Failed to send product media", "error");
        await loadInbox({ silent: false });
      }
    } finally {
      setSending(false);
    }
  };

  const patchThread = async (payload, msg) => {
    if (!selectedId) return;
    const res = await fetch("/api/crm/inbox", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threadId: selectedId, ...payload }),
    });
    if (res.ok) {
      onToast?.(msg, "success");
      loadInbox({ silent: false });
    } else {
      const j = await res.json().catch(() => ({}));
      onToast?.(j.error || "Update failed", "error");
    }
  };

  return (
    <div className="space-y-4">
      {/* Header + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
            OMNICHANNEL INBOX & SALES CRM
          </span>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold">
            Customer Chats, AI Takeover & Follow-ups
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-full bg-white dark:bg-[#16181D] border font-semibold">
            Chats: {stats.totalThreads}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 font-bold">
            Unread: {stats.unreadTotal}
          </span>
          <button
            type="button"
            onClick={() => setFollowUpOnly(!followUpOnly)}
            className={`px-3 py-1.5 rounded-full border font-bold flex items-center gap-1.5 ${
              followUpOnly ? "bg-amber-500 text-white border-amber-500" : "bg-amber-50 text-amber-800 border-amber-200"
            }`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Follow-ups Due: {stats.dueFollowUps}</span>
          </button>
          <button
            type="button"
            onClick={() => setAutoSync(!autoSync)}
            className={`px-3 py-1.5 rounded-full border font-semibold ${
              autoSync ? "bg-emerald-600 text-white border-emerald-600" : "bg-white dark:bg-[#16181D]"
            }`}
          >
            {autoSync ? "LIVE 5s Sync" : "Paused Sync"}
          </button>
          <button
            type="button"
            onClick={() => loadInbox()}
            className="p-2 rounded-full border bg-white dark:bg-[#16181D] hover:border-brand-primary"
            title="Refresh Inbox"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        {["ALL", "MESSENGER", "WHATSAPP", "WEB"].map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => setChannel(ch)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border ${
              channel === ch ? "bg-brand-primary text-white border-brand-primary" : "bg-white dark:bg-[#16181D]"
            }`}
          >
            {ch === "ALL" ? "All Channels" : CHANNEL_STYLE[ch]?.label || ch}
          </button>
        ))}

        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="px-3 py-1.5 rounded-full bg-white dark:bg-[#16181D] border text-xs font-semibold"
        >
          <option value="ALL">All CRM Stages</option>
          {CRM_STAGES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>

        <div className="relative flex-1 min-w-[190px] max-w-xs ml-auto">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name, phone, message..."
            className="w-full pl-8 pr-3 py-1.5 rounded-full bg-white dark:bg-[#16181D] border text-xs"
          />
        </div>
      </div>

      {/* 3-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[620px]">
        {/* Left: Thread List */}
        <div
          className={`lg:col-span-3 bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden flex flex-col max-h-[660px] ${
            selectedId ? "hidden lg:flex" : "flex"
          }`}
        >
          <div className="px-4 py-3 border-b bg-[#FAF9F6] dark:bg-white/5 text-[11px] font-bold uppercase tracking-wider text-[#6E6D68]">
            Conversations ({threads.length})
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-[#E6E2D8]/50">
            {loading && threads.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6E6D68]">Loading conversations...</div>
            ) : threads.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6E6D68] space-y-2">
                <MessageSquare className="w-7 h-7 mx-auto text-[#C4BFB4]" />
                <p>No chats recorded yet. Incoming Messenger, WhatsApp & Web AI chats appear here live.</p>
              </div>
            ) : (
              threads.map((th) => {
                const chMeta = CHANNEL_STYLE[th.channel] || CHANNEL_STYLE.WEB;
                const active = th.id === selectedId;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => setSelectedId(th.id)}
                    className={`w-full text-left p-3.5 transition-colors flex flex-col gap-1.5 ${
                      active ? "bg-brand-primary/5 border-l-4 border-l-brand-primary" : "hover:bg-[#FAF9F6] dark:hover:bg-white/5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs truncate">{th.customerName || th.externalId}</span>
                      {th.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-bold">
                          {th.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                      <span className={`px-2 py-0.5 rounded-full border font-semibold ${chMeta.badge}`}>
                        {chMeta.label}
                      </span>
                      {th.aiPaused ? (
                        <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">
                          Manual
                        </span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                          AI On
                        </span>
                      )}
                      {th.customerPhone && (
                        <span className="text-emerald-700 font-mono font-semibold">{th.customerPhone}</span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#6E6D68] line-clamp-1">{th.lastMessage || "..."}</p>
                    <span className="text-[9px] text-[#6E6D68]">{formatShortTime(th.lastMessageAt)}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Center: Live Chat Messages & Human Reply */}
        <div
          className={`lg:col-span-5 bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden flex flex-col max-h-[660px] ${
            !selectedId ? "hidden lg:flex" : "flex"
          }`}
        >
          {!activeThread ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-xs text-[#6E6D68] space-y-2">
              <MessageSquare className="w-8 h-8 text-[#C4BFB4]" />
              <p>Select a conversation to view full history, take over from AI, or link customer orders.</p>
            </div>
          ) : (
            <>
              {/* Chat Top Bar */}
              <div className="px-4 py-3 border-b bg-[#FAF9F6] dark:bg-white/5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedId("")}
                    className="lg:hidden p-1.5 rounded-full border bg-white text-[#0C0D10]"
                    aria-label="Back to thread list"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate flex items-center gap-2">
                      <span>{activeThread.customerName || activeThread.externalId}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] border ${
                          CHANNEL_STYLE[activeThread.channel]?.badge || ""
                        }`}
                      >
                        {CHANNEL_STYLE[activeThread.channel]?.label || activeThread.channel}
                      </span>
                    </div>
                    <span className="text-[10px] text-[#6E6D68] font-mono">
                      {activeThread.customerPhone || `ID: ${activeThread.externalId}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    patchThread(
                      { aiPaused: !activeThread.aiPaused },
                      activeThread.aiPaused ? "AI Auto-Reply Resumed" : "AI Paused — Manual Mode Active"
                    )
                  }
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 shrink-0 ${
                    activeThread.aiPaused
                      ? "bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  }`}
                >
                  {activeThread.aiPaused ? (
                    <>
                      <PlayCircle className="w-3.5 h-3.5" />
                      <span>AI Paused (Resume)</span>
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-3.5 h-3.5" />
                      <span>Pause AI (Take Over)</span>
                    </>
                  )}
                </button>
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF9F6]/50 dark:bg-black/20">
                {(activeThread.messages || []).map((m) => {
                  const isCust = m.senderType === "CUSTOMER";
                  const isAi = m.senderType === "AI";
                  return (
                    <div key={m.id} className={`flex flex-col ${isCust ? "items-start" : "items-end"}`}>
                      <div className="flex items-center gap-1 text-[10px] text-[#6E6D68] mb-0.5 px-1">
                        {isCust ? <User className="w-3 h-3" /> : isAi ? <Bot className="w-3 h-3 text-brand-accent" /> : <Sparkles className="w-3 h-3 text-emerald-600" />}
                        <span className="font-semibold">
                          {isCust ? activeThread.customerName || "Customer" : isAi ? "AI Sales Agent" : m.senderName || "You (Admin)"}
                        </span>
                        <span>• {formatShortTime(m.createdAt)}</span>
                        {m.deliveryStatus === "FAILED" && (
                          <span className="text-rose-600 font-bold inline-flex items-center gap-0.5">
                            <AlertCircle className="w-3 h-3" /> Not Delivered
                          </span>
                        )}
                      </div>
                      <div
                        className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                          isCust
                            ? "bg-white dark:bg-[#16181D] border border-[#E6E2D8] text-[#0C0D10] dark:text-white rounded-tl-sm"
                            : isAi
                              ? "bg-[#1C1D22] text-white rounded-tr-sm"
                              : "bg-emerald-700 text-white rounded-tr-sm"
                        }`}
                      >
                        {m.body}
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              {/* Quick Send Product Photo & Video */}
              {catalogProducts.length > 0 && (
                <div className="px-3 pt-2 pb-1.5 border-t bg-[#FAF9F6] dark:bg-white/5 flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-brand-accent shrink-0" />
                  <select
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-full border bg-white dark:bg-[#16181D] text-[11px]"
                  >
                    <option value="">Select a product to send Photo & Video...</option>
                    {catalogProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.bengaliName || p.name} (৳{p.price}){p.videoUrl ? " [Photo + Video]" : " [Photo]"}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedProductId || sending}
                    onClick={handleSendProductMedia}
                    className="px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shrink-0 disabled:opacity-50"
                  >
                    Send Media
                  </button>
                </div>
              )}

              {/* Quick Bangla Sales Templates */}
              <div className="px-3 pt-2 pb-1 border-t bg-white dark:bg-[#16181D] flex gap-1.5 overflow-x-auto no-scrollbar">
                {QUICK_TEMPLATES.map((tpl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setReplyText(tpl)}
                    className="px-2.5 py-1 rounded-full bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] hover:border-brand-primary text-[10px] whitespace-nowrap shrink-0"
                  >
                    {tpl.slice(0, 36)}...
                  </button>
                ))}
              </div>

              {/* Reply Input */}
              <form onSubmit={handleSendReply} className="p-3 bg-white dark:bg-[#16181D] space-y-2">
                <div className="flex items-center justify-between text-[10px] text-[#6E6D68] px-1">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pauseOnReply}
                      onChange={(e) => setPauseOnReply(e.target.checked)}
                    />
                    <span>Auto-pause AI when I reply manually</span>
                  </label>
                  {activeThread.channel === "MESSENGER" && (
                    <span>Meta 24h Window Rule applies</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply via ${CHANNEL_STYLE[activeThread.channel]?.label || activeThread.channel}...`}
                    className="flex-1 px-4 py-2.5 rounded-full border bg-[#FAF9F6] dark:bg-white/5 text-xs focus:outline-none focus:border-brand-primary"
                  />
                  <button
                    type="submit"
                    disabled={sending || !replyText.trim()}
                    className="px-4 py-2.5 rounded-full bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sending ? "Sending" : "Send"}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Right: Customer 360 CRM & Real Sales Monitor */}
        <div className="lg:col-span-4 bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 p-4 space-y-4 overflow-y-auto max-h-[660px] text-xs">
          {!activeThread ? (
            <div className="h-full flex items-center justify-center text-[#6E6D68] text-center p-6">
              Select a chat to manage Customer CRM, Follow-ups, and Delivered Sales.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between border-b pb-2.5">
                <span className="font-bold text-sm">Customer 360 & Follow-up</span>
                {crmForm.customerPhone && (
                  <div className="flex items-center gap-1.5">
                    <a
                      href={`tel:${crmForm.customerPhone}`}
                      className="px-2.5 py-1 rounded-full bg-stone-100 text-[#0C0D10] font-semibold inline-flex items-center gap-1 hover:bg-stone-200"
                    >
                      <Phone className="w-3 h-3" /> Call
                    </a>
                    <a
                      href={getWhatsAppUrl(crmForm.customerPhone, `আসসালামু আলাইকুম ${crmForm.customerName || ""}, বিক্রি বাজার থেকে বলছি।`)}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2.5 py-1 rounded-full bg-emerald-600 text-white font-semibold inline-flex items-center gap-1 hover:bg-emerald-700"
                    >
                      WA <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {/* CRM Fields Form */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Customer Name</label>
                    <input
                      value={crmForm.customerName}
                      onChange={(e) => setCrmForm({ ...crmForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Mobile (Links Orders)</label>
                    <input
                      value={crmForm.customerPhone}
                      onChange={(e) => setCrmForm({ ...crmForm, customerPhone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Pipeline Stage</label>
                    <select
                      value={crmForm.crmStage}
                      onChange={(e) => setCrmForm({ ...crmForm, crmStage: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs font-semibold"
                    >
                      {CRM_STAGES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Customer Type (কেমন)</label>
                    <select
                      value={crmForm.customerQuality}
                      onChange={(e) => setCrmForm({ ...crmForm, customerQuality: e.target.value })}
                      className="w-full px-2.5 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs font-semibold"
                    >
                      {QUALITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Follow-up Schedule</label>
                  <input
                    type="datetime-local"
                    value={crmForm.followUpAt}
                    onChange={(e) => setCrmForm({ ...crmForm, followUpAt: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-[#6E6D68] block mb-1">Follow-up / CRM Note</label>
                  <textarea
                    rows={2}
                    value={crmForm.followUpNote}
                    onChange={(e) => setCrmForm({ ...crmForm, followUpNote: e.target.value })}
                    placeholder="e.g. Wants discount on 2 pcs, call tomorrow 5 PM..."
                    className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 text-xs"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => patchThread(crmForm, "Customer CRM & Follow-up saved!")}
                  className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold hover:opacity-95"
                >
                  Save CRM & Link Phone
                </button>
              </div>

              {/* Linked Orders & Real Delivery Status */}
              <div className="pt-3 border-t space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px] uppercase tracking-wider text-[#6E6D68]">
                    Real Sales & Delivery Status
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigateTab?.("orders")}
                    className="text-[11px] font-bold text-brand-accent hover:underline"
                  >
                    Open Orders Tab →
                  </button>
                </div>

                {!customerSummary ? (
                  <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border text-[11px] text-[#6E6D68]">
                    {crmForm.customerPhone
                      ? "No orders placed from this mobile number yet."
                      : "Save customer's 11-digit mobile number above to automatically track their orders & Steadfast delivery."}
                  </div>
                ) : (
                  <>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                        <span className="text-[9px] text-emerald-700 font-bold block">Delivered</span>
                        <strong className="text-sm text-emerald-800">{customerSummary.deliveredCount}</strong>
                      </div>
                      <div className="p-2 rounded-xl bg-amber-50 border border-amber-200">
                        <span className="text-[9px] text-amber-700 font-bold block">Active</span>
                        <strong className="text-sm text-amber-800">{customerSummary.activeCount}</strong>
                      </div>
                      <div className="p-2 rounded-xl bg-[#FAF9F6] border">
                        <span className="text-[9px] text-[#6E6D68] font-bold block">Delivered ৳</span>
                        <strong className="text-xs">{formatPrice(customerSummary.deliveredSpent)}</strong>
                      </div>
                    </div>

                    <div className="space-y-1.5 max-h-44 overflow-y-auto">
                      {customerSummary.recentOrders.map((o) => (
                        <div key={o.id} className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border space-y-1">
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold">{o.orderNumber}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                o.status === "DELIVERED"
                                  ? "bg-emerald-100 text-emerald-800"
                                  : ["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)
                                    ? "bg-rose-100 text-rose-700"
                                    : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {o.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-[#6E6D68]">
                            <span>{o.source || "DIRECT"}</span>
                            {o.trackingNumber && (
                              <span className="inline-flex items-center gap-1 font-mono text-emerald-700">
                                <Truck className="w-3 h-3" /> {o.trackingNumber}
                              </span>
                            )}
                            <strong className="text-[#0C0D10] dark:text-white">{formatPrice(o.total)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
