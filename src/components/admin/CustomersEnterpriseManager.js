"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Search,
  ShieldBan,
  ShieldCheck,
  Crown,
  Eye,
  MessageSquare,
  X,
  Phone,
  CalendarClock,
  CheckCircle2,
  Truck,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";
import { formatPrice, getWhatsAppUrl } from "@/lib/utils";

const QUALITY_META = {
  VIP_GREAT: { label: "VIP / Loyal", cls: "bg-amber-100 text-amber-800 border-amber-200" },
  GOOD: { label: "Good Buyer", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  PRICE_BARGAIN: { label: "Bargain / Price Sensitive", cls: "bg-sky-100 text-sky-800 border-sky-200" },
  FOLLOW_UP_NEEDED: { label: "Needs Follow-up", cls: "bg-purple-100 text-purple-800 border-purple-200" },
  RETURN_RISK: { label: "Cancel / Return Risk", cls: "bg-rose-100 text-rose-700 border-rose-200" },
};

const STAGE_OPTIONS = [
  { value: "NEW", label: "New Customer" },
  { value: "FOLLOW_UP", label: "Follow-up Scheduled" },
  { value: "CONFIRMED", label: "Order Confirmed" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "REPEAT_VIP", label: "Repeat VIP" },
  { value: "RETURN_RISK", label: "Return / Cancel Risk" },
];

export default function CustomersEnterpriseManager({ onToast, onOpenChatThread }) {
  const [customers, setCustomers] = useState([]);
  const [guests, setGuests] = useState([]);
  const [viewMode, setViewMode] = useState("all"); // all | registered | guests | followups
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [qualityFilter, setQualityFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [crmEdit, setCrmEdit] = useState({
    crmStage: "NEW",
    quality: "GOOD",
    followUpAt: "",
    followUpNote: "",
  });
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/customers?group=${groupFilter}&q=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const json = await res.json();
        setCustomers(json.customers || []);
        setGuests(json.guests || []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [groupFilter, q]);

  const openProfile = (c) => {
    setSelectedCustomer(c);
    setCrmEdit({
      crmStage: c.crmStage || "NEW",
      quality: c.quality || "GOOD",
      followUpAt: c.followUpAt ? new Date(c.followUpAt).toISOString().slice(0, 16) : "",
      followUpNote: c.followUpNote || "",
    });
  };

  const patchCustomer = async (payload, msg, keepOpen = false) => {
    const res = await fetch("/api/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      onToast?.(msg, "success");
      await load();
      if (!keepOpen && selectedCustomer?.id === payload.customerId) {
        setSelectedCustomer(null);
      } else if (keepOpen && data.note && selectedCustomer) {
        setSelectedCustomer((prev) =>
          prev ? { ...prev, notes: [data.note, ...(prev.notes || [])] } : null
        );
      }
    } else {
      onToast?.(data.error || "Update failed", "error");
    }
  };

  const unifiedList = useMemo(() => {
    const byPhone = new Map();
    for (const c of customers) {
      const key = c.normPhone || c.phone || c.id;
      byPhone.set(key, c);
    }
    for (const g of guests) {
      const key = g.normPhone || g.phone || g.id;
      if (!byPhone.has(key)) byPhone.set(key, g);
    }
    return Array.from(byPhone.values());
  }, [customers, guests]);

  const followUpsList = useMemo(
    () => unifiedList.filter((c) => c.followUpAt || c.crmStage === "FOLLOW_UP" || c.quality === "FOLLOW_UP_NEEDED"),
    [unifiedList]
  );

  const summary = useMemo(() => {
    let deliveredOrders = 0;
    let deliveredRevenue = 0;
    let riskCount = 0;
    for (const c of unifiedList) {
      deliveredOrders += Number(c.deliveredCount || 0);
      deliveredRevenue += Number(c.deliveredSpent || 0);
      if (c.quality === "RETURN_RISK") riskCount += 1;
    }
    return {
      totalCustomers: unifiedList.length,
      deliveredOrders,
      deliveredRevenue,
      followUpsCount: followUpsList.length,
      riskCount,
    };
  }, [unifiedList, followUpsList]);

  const baseList =
    viewMode === "registered"
      ? customers
      : viewMode === "guests"
        ? guests
        : viewMode === "followups"
          ? followUpsList
          : unifiedList;

  const activeList =
    qualityFilter === "ALL"
      ? baseList
      : baseList.filter((c) => c.quality === qualityFilter);

  return (
    <div className="space-y-5">
      {/* CRM Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10">
          <span className="text-[10px] font-bold uppercase text-[#6E6D68] block">Total Customers</span>
          <strong className="font-editorial text-2xl font-bold mt-1 block">{summary.totalCustomers}</strong>
          <span className="text-[10px] text-[#6E6D68]">{customers.length} registered • {guests.length} guest</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10">
          <span className="text-[10px] font-bold uppercase text-emerald-700 block">Real Delivered Sales</span>
          <strong className="font-editorial text-2xl font-bold mt-1 block text-emerald-700">
            {formatPrice(summary.deliveredRevenue)}
          </strong>
          <span className="text-[10px] text-[#6E6D68]">{summary.deliveredOrders} delivered orders</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10">
          <span className="text-[10px] font-bold uppercase text-amber-700 block">Follow-ups Pending</span>
          <strong className="font-editorial text-2xl font-bold mt-1 block text-amber-700">{summary.followUpsCount}</strong>
          <span className="text-[10px] text-[#6E6D68]">Call or message reminder</span>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10">
          <span className="text-[10px] font-bold uppercase text-rose-600 block">Return / Cancel Risk</span>
          <strong className="font-editorial text-2xl font-bold mt-1 block text-rose-600">{summary.riskCount}</strong>
          <span className="text-[10px] text-[#6E6D68]">Verify before shipping</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setViewMode("all")}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold ${viewMode === "all" ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"}`}
          >
            All Customers ({unifiedList.length})
          </button>
          <button
            onClick={() => setViewMode("guests")}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold ${viewMode === "guests" ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"}`}
          >
            Guest Checkout ({guests.length})
          </button>
          <button
            onClick={() => setViewMode("registered")}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold ${viewMode === "registered" ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"}`}
          >
            Registered ({customers.length})
          </button>
          <button
            onClick={() => setViewMode("followups")}
            className={`px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 ${viewMode === "followups" ? "bg-amber-600 text-white" : "bg-amber-50 text-amber-800 border border-amber-200"}`}
          >
            <CalendarClock className="w-3.5 h-3.5" />
            <span>Follow-ups ({followUpsList.length})</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, phone, email..."
              className="pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border text-xs"
            />
          </div>
          <select
            value={qualityFilter}
            onChange={(e) => setQualityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border text-xs font-semibold"
          >
            <option value="ALL">All Quality Types</option>
            {Object.entries(QUALITY_META).map(([k, v]) => (
              <option key={k} value={k}>
                {v.label}
              </option>
            ))}
          </select>
          {viewMode === "registered" && (
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border text-xs font-semibold"
            >
              <option value="ALL">All Segments</option>
              <option value="VIP">VIP Members</option>
              <option value="REGULAR">Regular</option>
              <option value="WHOLESALE">Wholesale</option>
            </select>
          )}
        </div>
      </div>

      {/* Customer CRM Table */}
      <div className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b text-[10px] uppercase text-[#6E6D68]">
              <tr>
                <th className="px-4 py-3.5">Customer & Source</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Orders / Delivered</th>
                <th className="px-4 py-3.5">Total / Delivered ৳</th>
                <th className="px-4 py-3.5">Quality (কেমন) & Stage</th>
                <th className="px-4 py-3.5">Follow-up</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D8]/50">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">Loading customers...</td></tr>
              ) : activeList.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">No customers found.</td></tr>
              ) : (
                activeList.map((c) => {
                  const qMeta = QUALITY_META[c.quality] || QUALITY_META.GOOD;
                  return (
                    <tr key={c.id} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-white/5">
                      <td className="px-4 py-3">
                        <div className="font-semibold flex items-center gap-1.5">
                          <span>{c.name}</span>
                          {c.customerGroup === "VIP" && <Crown className="w-3.5 h-3.5 text-amber-500" />}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-[#6E6D68]">
                          <span>{c.isGuest ? "Guest" : "Account"}</span>
                          {c.lastOrderSource && (
                            <span className="px-1.5 py-0.5 rounded bg-stone-100 text-[#0C0D10] font-bold">
                              {c.lastOrderSource}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[#6E6D68]">
                        <div className="font-mono font-semibold text-[#0C0D10] dark:text-white">{c.phone}</div>
                        <div className="text-[10px]">{c.email || c.addresses?.[0]?.district || ""}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold">
                          <span className="text-emerald-700">{c.deliveredCount || 0} Deliv</span>
                          <span className="text-[#6E6D68] font-normal"> / {c.ordersCount || 0} Total</span>
                        </div>
                        {c.latestTrackingNumber && (
                          <div className="text-[10px] font-mono text-emerald-700 flex items-center gap-1">
                            <Truck className="w-3 h-3" /> {c.latestTrackingNumber}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-brand-primary dark:text-brand-accentBright">
                          {formatPrice(c.totalSpent)}
                        </div>
                        <div className="text-[10px] text-emerald-700 font-semibold">
                          Delivered: {formatPrice(c.deliveredSpent || 0)}
                        </div>
                      </td>
                      <td className="px-4 py-3 space-y-1">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border inline-block ${qMeta.cls}`}>
                          {qMeta.label}
                        </span>
                        <div className="text-[10px] font-semibold text-[#6E6D68]">{c.crmStage}</div>
                      </td>
                      <td className="px-4 py-3 text-[11px]">
                        {c.followUpAt ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold inline-block">
                            {new Date(c.followUpAt).toLocaleDateString()}
                          </span>
                        ) : (
                          <span className="text-[#6E6D68]">—</span>
                        )}
                        {c.followUpNote && (
                          <p className="text-[10px] text-[#6E6D68] line-clamp-1 max-w-[140px] mt-0.5">{c.followUpNote}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                        {c.phone && (
                          <>
                            <a
                              href={`tel:${c.phone}`}
                              className="inline-flex p-1.5 rounded-lg hover:bg-stone-100 text-[#0C0D10]"
                              title="Call Customer"
                            >
                              <Phone className="w-3.5 h-3.5" />
                            </a>
                            <a
                              href={getWhatsAppUrl(c.phone, `আসসালামু আলাইকুম ${c.name}, বিক্রি বাজার থেকে বলছি।`)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex p-1.5 rounded-lg hover:bg-emerald-50 text-emerald-600"
                              title="Open WhatsApp"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </>
                        )}
                        {c.latestThreadId && onOpenChatThread && (
                          <button
                            onClick={() => onOpenChatThread(c.latestThreadId)}
                            className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600"
                            title="Open Chat in Inbox"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => openProfile(c)}
                          className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10"
                          title="CRM 360 Profile"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {!c.isGuest && (
                          <button
                            onClick={() =>
                              patchCustomer(
                                { customerId: c.id, isBlocked: !c.isBlocked },
                                c.isBlocked ? "Customer unblocked" : "Customer blocked"
                              )
                            }
                            className={`p-1.5 rounded-lg ${c.isBlocked ? "text-emerald-600" : "text-rose-500"}`}
                            title={c.isBlocked ? "Unblock" : "Block"}
                          >
                            {c.isBlocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldBan className="w-4 h-4" />}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer 360 CRM Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181D] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border space-y-5 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b">
              <div>
                <h3 className="font-editorial text-xl font-bold">{selectedCustomer.name}</h3>
                <p className="text-[#6E6D68]">
                  {selectedCustomer.phone} • {selectedCustomer.email || "Guest Checkout"}
                </p>
              </div>
              <button onClick={() => setSelectedCustomer(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Total Orders</span>
                <strong className="text-base">{selectedCustomer.ordersCount}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-50 border border-emerald-200">
                <span className="text-[10px] text-emerald-700 block font-bold">Delivered</span>
                <strong className="text-base text-emerald-800">
                  {selectedCustomer.deliveredCount || 0} ({formatPrice(selectedCustomer.deliveredSpent || 0)})
                </strong>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Cancel / Return</span>
                <strong className="text-base text-rose-600">{selectedCustomer.cancelledReturnedCount || 0}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Total Spent</span>
                <strong className="text-base">{formatPrice(selectedCustomer.totalSpent)}</strong>
              </div>
            </div>

            {/* CRM Follow-up & Quality Controls (Registered + Guest) */}
            <div className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border space-y-3">
              <div className="font-bold text-[11px] uppercase tracking-wider text-brand-accent">
                CRM Pipeline, Customer Quality & Follow-up
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="text-[10px] text-[#6E6D68] font-bold block mb-1">Stage</label>
                  <select
                    value={crmEdit.crmStage}
                    onChange={(e) => setCrmEdit({ ...crmEdit, crmStage: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border bg-white dark:bg-[#16181D] text-xs font-semibold"
                  >
                    {STAGE_OPTIONS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#6E6D68] font-bold block mb-1">Quality (কাস্টমার কেমন)</label>
                  <select
                    value={crmEdit.quality}
                    onChange={(e) => setCrmEdit({ ...crmEdit, quality: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border bg-white dark:bg-[#16181D] text-xs font-semibold"
                  >
                    {Object.entries(QUALITY_META).map(([k, v]) => (
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#6E6D68] font-bold block mb-1">Follow-up Date/Time</label>
                  <input
                    type="datetime-local"
                    value={crmEdit.followUpAt}
                    onChange={(e) => setCrmEdit({ ...crmEdit, followUpAt: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl border bg-white dark:bg-[#16181D] text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  value={crmEdit.followUpNote}
                  onChange={(e) => setCrmEdit({ ...crmEdit, followUpNote: e.target.value })}
                  placeholder="Follow-up note (e.g. Call after delivery / Offer combo)..."
                  className="flex-1 px-3 py-2 rounded-xl border bg-white dark:bg-[#16181D] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    patchCustomer(
                      {
                        customerId: selectedCustomer.id,
                        isGuest: selectedCustomer.isGuest,
                        phone: selectedCustomer.phone,
                        name: selectedCustomer.name,
                        ...crmEdit,
                      },
                      "CRM Follow-up updated",
                      true
                    )
                  }
                  className="px-4 py-2 rounded-xl bg-brand-primary text-white font-semibold"
                >
                  Save CRM
                </button>
              </div>
            </div>

            {!selectedCustomer.isGuest && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Account Segment:</span>
                {["REGULAR", "VIP", "WHOLESALE"].map((g) => (
                  <button
                    key={g}
                    onClick={() =>
                      patchCustomer({ customerId: selectedCustomer.id, customerGroup: g }, `Customer group set to ${g}`)
                    }
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                      selectedCustomer.customerGroup === g ? "bg-brand-primary text-white" : "border"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <strong className="text-[10px] uppercase text-[#6E6D68] block">
                Orders & Courier Tracking History
              </strong>
              {(selectedCustomer.recentOrders || []).map((o) => (
                <div
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border"
                >
                  <span className="font-mono font-bold">{o.orderNumber}</span>
                  <span className="px-2 py-0.5 rounded bg-stone-200/70 text-[10px] font-semibold">
                    {o.source || "DIRECT"}
                  </span>
                  {o.trackingNumber && (
                    <span className="font-mono text-[10px] text-emerald-700 inline-flex items-center gap-1">
                      <Truck className="w-3 h-3" /> {o.trackingNumber}
                    </span>
                  )}
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      o.status === "DELIVERED"
                        ? "bg-emerald-100 text-emerald-800"
                        : ["CANCELLED", "RETURNED", "REFUNDED"].includes(o.status)
                          ? "bg-rose-100 text-rose-700"
                          : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {o.status}
                  </span>
                  <span className="font-bold">{formatPrice(o.total)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-2 border-t">
              <strong className="text-[10px] uppercase text-[#6E6D68] flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" /> Internal CRM Notes
              </strong>
              {(selectedCustomer.notes || []).map((n) => (
                <div key={n.id} className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 text-[11px] flex justify-between gap-2">
                  <span>{n.note}</span>
                  <span className="text-[10px] text-[#6E6D68] shrink-0">{n.authorName || "Admin"}</span>
                </div>
              ))}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  patchCustomer(
                    {
                      action: "add_note",
                      customerId: selectedCustomer.id,
                      isGuest: selectedCustomer.isGuest,
                      phone: selectedCustomer.phone,
                      name: selectedCustomer.name,
                      note: noteText,
                    },
                    "Customer note added",
                    true
                  );
                  setNoteText("");
                }}
                className="flex gap-2"
              >
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add note (e.g. Verified on call, good customer)..."
                  className="flex-1 px-3 py-2 rounded-full border bg-[#FAF9F6] dark:bg-white/5"
                />
                <button type="submit" className="px-4 py-2 rounded-full bg-brand-primary text-white font-semibold">
                  Save
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
