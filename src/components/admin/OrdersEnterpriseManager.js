"use client";

import { useState, useEffect } from "react";
import {
  Search,
  Printer,
  Truck,
  Clock,
  CheckCircle2,
  X,
  MessageSquare,
  RotateCcw,
  Eye,
  CheckSquare,
  Square,
  Package,
  Pencil,
  Trash2,
  Save,
  Share2,
  Mail,
  Copy,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { bdDivisions, bdDistrictsByDivision } from "@/lib/bdData";
import { useCMS } from "@/context/CMSContext";

const ORDER_STATUSES = [
  "ALL", "NEW", "PENDING", "CONFIRMED", "PROCESSING", "PACKED",
  "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED", "REFUNDED",
];

export default function OrdersEnterpriseManager({ onToast }) {
  const { siteSettings } = useCMS();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [sourceFilter, setSourceFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailOrder, setDetailOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [noteInput, setNoteInput] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders?status=${statusFilter}&source=${sourceFilter}&q=${encodeURIComponent(q)}&limit=100`
      );
      const data = await res.json();
      if (res.ok) setOrders(data.orders || []);
    } catch {
      onToast?.("Failed to load orders", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter, sourceFilter, q]);

  const updateOrderStatus = async (orderNumber, status) => {
    const res = await fetch(`/api/orders/${orderNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok) {
      if (json.courierAutoBooked) {
        onToast?.(
          `Confirmed & Auto-Booked Steadfast! Tracking: ${json.courierAutoBooked.trackingNumber}`,
          "success"
        );
      } else if (json.courierWarning) {
        onToast?.(`Order updated to ${status}, but Steadfast warning: ${json.courierWarning}`, "error");
      } else {
        onToast?.(`Order ${orderNumber} updated to ${status}`, "success");
      }
      if (detailOrder?.orderNumber === orderNumber) setDetailOrder(json.order);
      loadOrders();
    } else {
      onToast?.(json.error || "Failed to update status", "error");
    }
  };

  const bookCourier = async (order, courierCode) => {
    const res = await fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "book_courier",
        orderNumber: order.orderNumber,
        courierCode,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      onToast?.(
        `${data.bookedLive ? "LIVE " : ""}Booked ${courierCode}: Tracking ${data.trackingNumber || data.shipment?.trackingNumber}`,
        "success"
      );
      loadOrders();
    } else {
      onToast?.(data.error || "Courier booking failed", "error");
    }
  };

  const handleBulkStatus = async (status) => {
    if (selectedIds.length === 0) return;
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, status }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      if (data.warnings?.length) {
        onToast?.(`Bulk updated, Steadfast warning: ${data.warnings[0]}`, "error");
      } else if (data.bookedCount > 0) {
        onToast?.(`Confirmed ${selectedIds.length} orders & auto-booked ${data.bookedCount} with Steadfast!`, "success");
      } else {
        onToast?.(`Updated ${selectedIds.length} orders to ${status}`, "success");
      }
      setSelectedIds([]);
      loadOrders();
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (
      !window.confirm(
        `Delete ${selectedIds.length} selected order(s)? They will be removed from order lists and sales reports.`
      )
    )
      return;
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "bulk_delete", ids: selectedIds }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      onToast?.(`Deleted ${data.count ?? selectedIds.length} order(s)`, "success");
      setSelectedIds([]);
      loadOrders();
    } else {
      onToast?.(data.error || "Bulk delete failed", "error");
    }
  };

  const deleteOrder = async (orderNumber) => {
    if (
      !window.confirm(
        `Delete order ${orderNumber}? It will be removed from order lists and sales reports. This cannot be undone.`
      )
    )
      return;
    const res = await fetch(`/api/orders/${orderNumber}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      onToast?.(`Order ${orderNumber} deleted`, "success");
      setSelectedIds((prev) => prev.filter((x) => x !== orderNumber));
      if (detailOrder?.orderNumber === orderNumber) {
        setDetailOrder(null);
        setEditing(false);
      }
      loadOrders();
    } else {
      onToast?.(data.error || "Failed to delete order", "error");
    }
  };

  const startEditing = () => {
    if (!detailOrder) return;
    setEditForm({
      customerName: detailOrder.customerName || "",
      customerPhone: detailOrder.phone || detailOrder.customerPhone || "",
      division: detailOrder.division || "Dhaka (ঢাকা)",
      district: detailOrder.district || "Dhaka (ঢাকা - City)",
      address: detailOrder.address || "",
      deliveryNotes: detailOrder.deliveryNotes || detailOrder.notes || "",
      shippingFee: Number(detailOrder.shippingFee ?? detailOrder.deliveryFee ?? 0),
      autoShipping: true,
    });
    setEditing(true);
  };

  const saveOrderEdit = async (e) => {
    e.preventDefault();
    if (!detailOrder || !editForm) return;
    const res = await fetch(`/api/orders/${detailOrder.orderNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "edit_details", ...editForm }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setDetailOrder(data.order);
      setEditing(false);
      loadOrders();
      onToast?.("Order details updated", "success");
    } else {
      onToast?.(data.error || "Failed to update order", "error");
    }
  };

  const addOrderNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || !detailOrder) return;
    const res = await fetch(`/api/orders/${detailOrder.orderNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "add_note", note: noteInput }),
    });
    if (res.ok) {
      setNoteInput("");
      const refreshed = await fetch(`/api/orders/${detailOrder.orderNumber}`);
      if (refreshed.ok) setDetailOrder((await refreshed.json()).order);
      onToast?.("Order note saved", "success");
    }
  };

  const initiateRefund = async (order) => {
    const reason = prompt(`Refund reason for ${order.orderNumber}:`, "Customer return / cancellation");
    if (!reason) return;
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "create_refund",
        orderNumber: order.orderNumber,
        amount: order.total,
        reason,
        method: "bKash",
        processImmediately: true,
      }),
    });
    if (res.ok) {
      onToast?.(`Refund processed for ${order.orderNumber}`, "success");
      loadOrders();
    }
  };

  const buildInvoiceText = (order) => {
    if (!order) return "";
    const brand = siteSettings?.siteName || "Bikri Bazar";
    const lines = [
      `${brand} — INVOICE ${order.orderNumber}`,
      `Date: ${order.date}`,
      `Customer: ${order.customerName} (${order.phone})`,
      `Ship To: ${order.address}${order.district ? `, ${order.district}` : ""}`,
      `Payment: ${order.paymentMethod} (${order.paymentStatus})`,
      `Status: ${order.status}`,
      "",
      "Items:",
      ...(order.orderItems || []).map(
        (it) => `• ${it.productName} × ${it.quantity} — ${formatPrice(it.totalPrice)}`
      ),
      "",
      `Subtotal: ${formatPrice(order.subtotal)}`,
      order.discountAmount > 0 ? `Discount: -${formatPrice(order.discountAmount)}` : null,
      order.taxAmount > 0 ? `VAT/Tax: ${formatPrice(order.taxAmount)}` : null,
      `Shipping: ${formatPrice(order.shippingFee || 0)}`,
      `Grand Total: ${formatPrice(order.total)}`,
      "",
      `${brand} • ${siteSettings?.hotline || ""} • ${siteSettings?.email || ""}`,
    ].filter(Boolean);
    return lines.join("\n");
  };

  const shareInvoice = async (channel) => {
    const text = buildInvoiceText(invoiceOrder);
    const subject = `Invoice ${invoiceOrder?.orderNumber || ""} — ${siteSettings?.siteName || "Bikri Bazar"}`;

    if (channel === "whatsapp") {
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
    } else if (channel === "email") {
      window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
    } else if (channel === "copy") {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
        onToast?.("Invoice summary copied", "success");
      } catch {
        onToast?.("Could not copy invoice text", "error");
      }
    } else if (channel === "native") {
      if (typeof navigator !== "undefined" && navigator.share) {
        try {
          await navigator.share({ title: subject, text });
        } catch {}
      } else {
        onToast?.("Native share is not supported on this device", "error");
      }
    }
    setShareOpen(false);
  };

  const printInvoice = () => {
    setShareOpen(false);
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Status Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {ORDER_STATUSES.map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors ${
              statusFilter === st
                ? "bg-brand-primary text-white"
                : "bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10 text-[#6E6D68]"
            }`}
          >
            {st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      {/* Search & Bulk Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#16181D] p-4 rounded-2xl border border-[#E6E2D8] dark:border-white/10">
        <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search Order #, Customer Name, Phone, Tracking..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs focus:outline-none focus:border-brand-primary"
            />
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs font-semibold focus:outline-none focus:border-brand-primary"
            title="Filter by Ad / Traffic Source"
          >
            <option value="ALL">All Sources</option>
            <option value="META">Meta Ads</option>
            <option value="TIKTOK">TikTok Ads</option>
            <option value="DIRECT">Direct / Organic</option>
            <option value="GOOGLE">Google</option>
            <option value="WHATSAPP">WhatsApp</option>
          </select>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2 text-xs">
            <span className="font-bold text-brand-accent">{selectedIds.length} selected:</span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handleBulkStatus(e.target.value);
                e.target.value = "";
              }}
              className="px-3 py-1.5 rounded-xl bg-brand-primary text-white font-semibold"
            >
              <option value="" disabled>Bulk Change Status...</option>
              {ORDER_STATUSES.filter((s) => s !== "ALL").map((s) => (
                <option key={s} value={s} className="text-black">{s}</option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleBulkDelete}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Selected
            </button>
          </div>
        )}
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b border-[#E6E2D8] dark:border-white/10 text-[10px] uppercase text-[#6E6D68]">
              <tr>
                <th className="px-4 py-3.5 w-8">
                  <button
                    onClick={() =>
                      setSelectedIds(selectedIds.length === orders.length ? [] : orders.map((o) => o.orderNumber))
                    }
                  >
                    {selectedIds.length > 0 && selectedIds.length === orders.length ? <CheckSquare className="w-4 h-4 text-brand-accent" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                <th className="px-4 py-3.5">Order ID</th>
                <th className="px-4 py-3.5">Customer & Address</th>
                <th className="px-4 py-3.5">Total / Profit</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Courier</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D8]/60 dark:divide-white/5">
              {loading ? (
                <tr><td colSpan={8} className="py-10 text-center text-[#6E6D68]">Loading orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={8} className="py-10 text-center text-[#6E6D68]">No orders found.</td></tr>
              ) : (
                orders.map((o) => {
                  const isSel = selectedIds.includes(o.orderNumber);
                  const src = (o.source || "WEB").toUpperCase();
                  const srcLabel = src === "META" ? "Meta Ads" : src === "TIKTOK" ? "TikTok Ads" : src === "GOOGLE" ? "Google" : src === "WHATSAPP" ? "WhatsApp" : "Direct";
                  const srcCls =
                    src === "META"
                      ? "bg-blue-50 text-blue-700 border-blue-200"
                      : src === "TIKTOK"
                      ? "bg-pink-50 text-pink-700 border-pink-200"
                      : src === "GOOGLE"
                      ? "bg-amber-50 text-amber-700 border-amber-200"
                      : "bg-stone-100 text-stone-600 border-stone-200";
                  return (
                    <tr key={o.orderNumber} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-white/5">
                      <td className="px-4 py-3">
                        <button onClick={() => setSelectedIds(isSel ? selectedIds.filter((x) => x !== o.orderNumber) : [...selectedIds, o.orderNumber])}>
                          {isSel ? <CheckSquare className="w-4 h-4 text-brand-accent" /> : <Square className="w-4 h-4 text-[#6E6D68]" />}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold">{o.orderNumber}</div>
                        <div className="text-[10px] text-[#6E6D68]">{o.date}</div>
                        <span className={`mt-1 inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${srcCls}`}>
                          {srcLabel}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{o.customerName}</div>
                        <div className="text-[10px] text-[#6E6D68]">{o.phone} • {o.district}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold">{formatPrice(o.total)}</div>
                        <div className="text-[10px] text-emerald-600">Profit: {formatPrice(o.netProfit || 0)}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{o.paymentMethod}</div>
                        <span className={`text-[10px] font-bold ${o.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"}`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {o.trackingNumber ? (
                          <div>
                            <div className="font-semibold text-[11px]">{o.courierPartner}</div>
                            <div className="font-mono text-[10px] text-brand-accent">{o.trackingNumber}</div>
                          </div>
                        ) : (
                          <div className="flex gap-1">
                            <button onClick={() => bookCourier(o, "PATHAO")} className="px-2 py-1 rounded bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-200">Pathao</button>
                            <button onClick={() => bookCourier(o, "STEADFAST")} className="px-2 py-1 rounded bg-sky-50 text-sky-700 text-[10px] font-bold border border-sky-200">Steadfast</button>
                            <button onClick={() => bookCourier(o, "REDX")} className="px-2 py-1 rounded bg-red-50 text-red-700 text-[10px] font-bold border border-red-200">RedX</button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) => updateOrderStatus(o.orderNumber, e.target.value)}
                          className="px-2.5 py-1.5 rounded-xl border border-[#E6E2D8] dark:border-white/15 bg-white dark:bg-[#16181D] text-[11px] font-semibold"
                        >
                          {ORDER_STATUSES.filter((s) => s !== "ALL").map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                        <button onClick={() => { setDetailOrder(o); setEditing(false); }} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Order Timeline & Notes">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setInvoiceOrder(o)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Print / PDF Invoice">
                          <Printer className="w-4 h-4 text-brand-accent" />
                        </button>
                        <button onClick={() => initiateRefund(o)} className="p-1.5 rounded-lg hover:bg-purple-50 text-purple-600" title="Refund Order">
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        <button onClick={() => deleteOrder(o.orderNumber)} className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600" title="Delete Order (remove from sales)">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ORDER DETAIL & TIMELINE MODAL */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181D] rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-[#E6E2D8] dark:border-white/10 max-h-[90vh] overflow-y-auto space-y-6 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E2D8] dark:border-white/10">
              <div>
                <h3 className="font-editorial text-xl font-bold">Order {detailOrder.orderNumber}</h3>
                <p className="text-[#6E6D68]">{detailOrder.customerName} • {detailOrder.phone}</p>
              </div>
              <div className="flex items-center gap-1.5">
                {!editing && (
                  <button
                    onClick={startEditing}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E6E2D8] dark:border-white/15 text-[11px] font-semibold hover:bg-stone-100 dark:hover:bg-white/10"
                    title="Edit customer & shipping details"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                )}
                <button
                  onClick={() => deleteOrder(detailOrder.orderNumber)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-semibold hover:bg-rose-100"
                  title="Delete order"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
                <button onClick={() => { setDetailOrder(null); setEditing(false); }} className="p-1.5 rounded-full hover:bg-stone-100 dark:hover:bg-white/10">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {editing && editForm && (
              <form onSubmit={saveOrderEdit} className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <strong className="text-[10px] uppercase text-brand-accent">Edit Customer & Shipping</strong>
                  <span className="text-[10px] text-[#6E6D68]">Subtotal stays fixed; shipping & total auto-update</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="block">
                    <span className="block font-semibold mb-1">Customer Name</span>
                    <input
                      type="text"
                      value={editForm.customerName}
                      onChange={(e) => setEditForm({ ...editForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                    />
                  </label>
                  <label className="block">
                    <span className="block font-semibold mb-1">Phone</span>
                    <input
                      type="text"
                      value={editForm.customerPhone}
                      onChange={(e) => setEditForm({ ...editForm, customerPhone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                    />
                  </label>
                  <label className="block">
                    <span className="block font-semibold mb-1">Division</span>
                    <select
                      value={editForm.division}
                      onChange={(e) => {
                        const div = e.target.value;
                        const dists = bdDistrictsByDivision[div] || [];
                        setEditForm({ ...editForm, division: div, district: dists[0] || editForm.district });
                      }}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                    >
                      {bdDivisions.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="block font-semibold mb-1">District</span>
                    <select
                      value={editForm.district}
                      onChange={(e) => setEditForm({ ...editForm, district: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                    >
                      {(bdDistrictsByDivision[editForm.division] || []).map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                      {!(bdDistrictsByDivision[editForm.division] || []).includes(editForm.district) && (
                        <option value={editForm.district}>{editForm.district}</option>
                      )}
                    </select>
                  </label>
                </div>
                <label className="block">
                  <span className="block font-semibold mb-1">Full Address</span>
                  <textarea
                    rows={2}
                    value={editForm.address}
                    onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                  />
                </label>
                <label className="block">
                  <span className="block font-semibold mb-1">Delivery Notes</span>
                  <input
                    type="text"
                    value={editForm.deliveryNotes}
                    onChange={(e) => setEditForm({ ...editForm, deliveryNotes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
                  />
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                  <label className="block">
                    <span className="block font-semibold mb-1">Shipping Fee (৳)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      disabled={editForm.autoShipping}
                      value={editForm.shippingFee}
                      onChange={(e) => setEditForm({ ...editForm, shippingFee: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10 disabled:opacity-60"
                    />
                  </label>
                  <label className="flex items-center gap-2 pb-2">
                    <input
                      type="checkbox"
                      checked={editForm.autoShipping}
                      onChange={(e) => setEditForm({ ...editForm, autoShipping: e.target.checked })}
                      className="accent-brand-primary"
                    />
                    <span className="font-semibold">Auto-calculate from district</span>
                  </label>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-brand-primary text-white font-semibold"
                  >
                    <Save className="w-4 h-4 text-brand-accentBright" /> Save Changes
                  </button>
                </div>
              </form>
            )}

            {!editing && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-1">
                  <strong className="block text-[10px] uppercase text-brand-accent">Shipping Destination</strong>
                  <p className="font-semibold">{detailOrder.customerName}</p>
                  <p>{detailOrder.address}, {detailOrder.district}</p>
                  {detailOrder.deliveryNotes && <p className="text-[#6E6D68]">Note: {detailOrder.deliveryNotes}</p>}
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 space-y-1">
                  <strong className="block text-[10px] uppercase text-brand-accent">Payment & Courier</strong>
                  <p>Method: <strong>{detailOrder.paymentMethod}</strong> ({detailOrder.paymentStatus})</p>
                  <p>Courier: <strong>{detailOrder.courierPartner || "Not Assigned"}</strong></p>
                  {detailOrder.trackingNumber && <p className="font-mono">Tracking: {detailOrder.trackingNumber}</p>}
                </div>
              </div>
            )}

            {/* Items */}
            <div className="space-y-2">
              <strong className="text-[10px] uppercase text-[#6E6D68] block">Order Line Items</strong>
              {(detailOrder.orderItems || []).map((it) => (
                <div key={it.id} className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10">
                  <div className="w-14 h-14 rounded-lg overflow-hidden bg-white border border-[#E6E2D8] dark:border-white/10 shrink-0 flex items-center justify-center">
                    {it.image ? (
                      <img
                        src={it.image}
                        alt={it.productName}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="w-6 h-6 text-[#6E6D68]" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold line-clamp-2">{it.productName}</div>
                    <div className="text-[10px] text-[#6E6D68] mt-0.5">SKU: {it.sku} {it.variantLabel && `• ${it.variantLabel}`} • Qty: {it.quantity}</div>
                  </div>
                  <div className="font-bold shrink-0">{formatPrice(it.totalPrice)}</div>
                </div>
              ))}
            </div>

            {/* Order Status Timeline */}
            <div className="space-y-2">
              <strong className="text-[10px] uppercase text-[#6E6D68] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-brand-accent" /> Status History Timeline
              </strong>
              <div className="space-y-2 border-l-2 border-brand-accent/40 pl-4">
                {(detailOrder.statusHistory || []).map((h) => (
                  <div key={h.id} className="space-y-0.5">
                    <div className="font-bold flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{h.toStatus}</span>
                      <span className="text-[10px] font-normal text-[#6E6D68]">{new Date(h.createdAt).toLocaleString()}</span>
                    </div>
                    {h.note && <p className="text-[11px] text-[#6E6D68]">{h.note}</p>}
                  </div>
                ))}
              </div>
            </div>

            {/* Internal Notes */}
            <div className="space-y-2.5 pt-2 border-t border-[#E6E2D8] dark:border-white/10">
              <strong className="text-[10px] uppercase text-[#6E6D68] flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-brand-accent" /> Staff Order Notes
              </strong>
              {(detailOrder.orderNotes || []).map((n) => (
                <div key={n.id} className="p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 text-[11px]">
                  <strong>{n.authorName}:</strong> {n.note}
                </div>
              ))}
              <form onSubmit={addOrderNote} className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add internal staff note..."
                  className="flex-1 px-3.5 py-2 rounded-full bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10"
                />
                <button type="submit" className="px-4 py-2 rounded-full bg-brand-primary text-white font-semibold">Add Note</button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* PROFESSIONAL PRINTABLE / SHAREABLE INVOICE */}
      {invoiceOrder && (
        <div className="invoice-overlay fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-start sm:items-center justify-center p-2 sm:p-4">
          <div
            id="invoice-print-area"
            className="invoice-sheet bg-white text-[#0C0D10] rounded-2xl sm:rounded-3xl max-w-3xl w-full shadow-2xl border border-[#E6E2D8] overflow-hidden"
          >
            {/* Brand accent rule */}
            <div
              className="h-1.5 w-full"
              style={{
                background: `linear-gradient(90deg, ${siteSettings?.brandPrimaryColor || "#0C0D10"}, ${siteSettings?.brandAccentColor || "#B58D3D"})`,
              }}
            />

            <div className="p-5 sm:p-8">
              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  {siteSettings?.logoUrl ? (
                    <div className="h-14 sm:h-16 px-2 rounded-xl bg-white border border-[#E6E2D8] flex items-center justify-center shadow-2xs overflow-hidden shrink-0">
                      <img
                        src={siteSettings.logoUrl}
                        alt={siteSettings?.siteName || "Bikri Bazar"}
                        className="h-9 sm:h-11 w-auto object-contain"
                      />
                    </div>
                  ) : (
                    <div
                      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 border overflow-hidden"
                      style={{
                        backgroundColor: siteSettings?.brandPrimaryColor || "#0C0D10",
                        borderColor: siteSettings?.brandPrimaryColor || "#0C0D10",
                        boxShadow: `0 0 0 1px ${siteSettings?.brandAccentColor || "#B58D3D"}4D`,
                      }}
                    >
                      <span
                        className="font-editorial text-xl font-bold"
                        style={{ color: siteSettings?.brandAccentColor || "#B58D3D" }}
                      >
                        {(siteSettings?.siteName || "BB").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="min-w-0">
                    {(() => {
                      const title = (siteSettings?.siteName || "BIKRI BAZAR").trim();
                      const words = title.split(/\s+/);
                      const lastWord = words.length >= 2 ? words.pop() : null;
                      const firstPart = words.join(" ");
                      return (
                        <h1 className="font-editorial text-xl sm:text-2xl font-extrabold tracking-tight leading-tight flex items-baseline gap-1.5 flex-wrap">
                          <span style={{ color: siteSettings?.brandPrimaryColor || "#0C0D10" }}>
                            {firstPart}
                          </span>
                          {lastWord && (
                            <span style={{ color: siteSettings?.brandAccentColor || "#B58D3D" }}>
                              {lastWord}
                            </span>
                          )}
                        </h1>
                      );
                    })()}
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className="w-2.5 h-[1.5px] rounded-full"
                        style={{ backgroundColor: siteSettings?.brandAccentColor || "#B58D3D" }}
                      />
                      <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6E6D68] leading-snug">
                        {siteSettings?.tagline || "Curated Lifestyle Marketplace"}
                      </span>
                    </div>
                    <p className="text-[10px] text-[#6E6D68] mt-1 line-clamp-1">
                      {siteSettings?.addressEn || siteSettings?.address || ""}
                    </p>
                    <p className="text-[10px] text-[#6E6D68]">
                      {siteSettings?.hotline || ""} • {siteSettings?.email || ""}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wide"
                    style={{
                      backgroundColor: `${siteSettings?.brandAccentColor || "#B58D3D"}1a`,
                      color: siteSettings?.brandAccentColor || "#B58D3D",
                    }}
                  >
                    {invoiceOrder.status}
                  </span>
                  <h2 className="font-editorial text-2xl sm:text-3xl font-bold mt-2">INVOICE</h2>
                  <p className="font-mono text-[11px] font-bold">{invoiceOrder.orderNumber}</p>
                  <p className="text-[10px] text-[#6E6D68]">Date: {invoiceOrder.date}</p>
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-5">
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6E6D68] font-bold">Billed To</span>
                  <p className="font-bold text-[12px] mt-1">{invoiceOrder.customerName}</p>
                  <p className="text-[10px]">{invoiceOrder.phone}</p>
                  {invoiceOrder.customerEmail && (
                    <p className="text-[10px] text-[#6E6D68] break-all">{invoiceOrder.customerEmail}</p>
                  )}
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6E6D68] font-bold">Ship To</span>
                  <p className="text-[10.5px] mt-1 leading-snug">{invoiceOrder.address}</p>
                  <p className="text-[10px] text-[#6E6D68]">
                    {invoiceOrder.district}
                    {invoiceOrder.division ? `, ${invoiceOrder.division}` : ""}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8]">
                  <span className="text-[9px] uppercase tracking-wider text-[#6E6D68] font-bold">Payment</span>
                  <p className="font-bold text-[12px] mt-1">{invoiceOrder.paymentMethod}</p>
                  <p
                    className={`text-[10px] font-bold ${
                      invoiceOrder.paymentStatus === "PAID" ? "text-emerald-600" : "text-amber-600"
                    }`}
                  >
                    {invoiceOrder.paymentStatus}
                  </p>
                  {invoiceOrder.trackingNumber && (
                    <p className="text-[9.5px] font-mono mt-1">
                      {invoiceOrder.courierPartner}: {invoiceOrder.trackingNumber}
                    </p>
                  )}
                </div>
              </div>

              {/* Items */}
              <div className="mt-4 rounded-xl border border-[#E6E2D8] overflow-hidden">
                <table className="w-full text-left text-[11px]">
                  <thead className="bg-[#0C0D10] text-white">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold w-8">#</th>
                      <th className="px-3 py-2.5 font-semibold">Item Description</th>
                      <th className="px-3 py-2.5 text-center font-semibold">Qty</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Unit Price</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6E2D8]">
                    {(invoiceOrder.orderItems || []).map((it, i) => (
                      <tr key={it.id} className="odd:bg-white even:bg-[#FAF9F6]">
                        <td className="px-3 py-2.5 text-[#6E6D68]">{i + 1}</td>
                        <td className="px-3 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-lg overflow-hidden bg-white border border-[#E6E2D8] shrink-0 flex items-center justify-center">
                              {it.image ? (
                                <img src={it.image} alt={it.productName} className="w-full h-full object-cover" />
                              ) : (
                                <Package className="w-4 h-4 text-[#6E6D68]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold line-clamp-1">{it.productName}</p>
                              <p className="text-[9.5px] text-[#6E6D68]">
                                SKU: {it.sku || "—"}
                                {it.variantLabel ? ` • ${it.variantLabel}` : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-center font-semibold">{it.quantity}</td>
                        <td className="px-3 py-2.5 text-right">{formatPrice(it.unitPrice)}</td>
                        <td className="px-3 py-2.5 text-right font-bold">{formatPrice(it.totalPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals + notes */}
              <div className="mt-4 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 text-[10px] text-[#6E6D68] space-y-1">
                  <p className="font-bold uppercase tracking-wide text-[#0C0D10]">Notes</p>
                  {invoiceOrder.deliveryNotes ? <p>{invoiceOrder.deliveryNotes}</p> : null}
                  <p>
                    {siteSettings?.invoiceFooterNote ||
                      "Goods once sold are subject to our return policy. This is a computer-generated invoice."}
                  </p>
                </div>
                <div className="w-full sm:w-64 text-[11px] space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-[#6E6D68]">Subtotal</span>
                    <span className="font-semibold">{formatPrice(invoiceOrder.subtotal)}</span>
                  </div>
                  {invoiceOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount</span>
                      <span>-{formatPrice(invoiceOrder.discountAmount)}</span>
                    </div>
                  )}
                  {invoiceOrder.taxAmount > 0 && (
                    <div className="flex justify-between">
                      <span>VAT / Tax</span>
                      <span>{formatPrice(invoiceOrder.taxAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span>{formatPrice(invoiceOrder.shippingFee || 0)}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 mt-1 border-t-2 border-[#0C0D10]">
                    <span className="font-bold text-[13px]">Grand Total</span>
                    <span className="font-editorial font-bold text-lg">{formatPrice(invoiceOrder.total)}</span>
                  </div>
                </div>
              </div>

              {/* Footer / signature */}
              <div className="mt-6 pt-4 border-t border-[#E6E2D8] flex items-end justify-between gap-4">
                <div className="text-[9.5px] text-[#6E6D68]">
                  <p className="font-bold text-[#0C0D10]">{siteSettings?.siteName || "BIKRI BAZAR"}</p>
                  <p>{siteSettings?.addressEn || siteSettings?.address || ""}</p>
                  <p>
                    {siteSettings?.hotline || ""} • {siteSettings?.email || ""}
                  </p>
                  <p className="mt-1">Thank you for shopping with us.</p>
                </div>
                <div className="text-center shrink-0">
                  <div className="w-32 border-t border-[#0C0D10]/40 pt-1 text-[9px] text-[#6E6D68]">
                    Authorized Signature
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="no-print flex flex-wrap items-center justify-end gap-2 px-5 sm:px-8 py-4 bg-[#FAF9F6] border-t border-[#E6E2D8]">
              <button
                onClick={() => {
                  setInvoiceOrder(null);
                  setShareOpen(false);
                }}
                className="px-4 py-2 rounded-full border border-[#E6E2D8] text-xs font-semibold hover:bg-white"
              >
                Close
              </button>

              <div className="relative">
                <button
                  onClick={() => setShareOpen((v) => !v)}
                  className="px-4 py-2 rounded-full border border-[#E6E2D8] bg-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-stone-50"
                >
                  <Share2 className="w-4 h-4 text-brand-accent" /> Share
                </button>
                {shareOpen && (
                  <div className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-xl border border-[#E6E2D8] shadow-xl overflow-hidden z-20 text-xs">
                    <button
                      onClick={() => shareInvoice("whatsapp")}
                      className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-[#FAF9F6] text-left font-medium"
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600" /> WhatsApp
                    </button>
                    <button
                      onClick={() => shareInvoice("email")}
                      className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-[#FAF9F6] text-left font-medium"
                    >
                      <Mail className="w-4 h-4 text-sky-600" /> Email
                    </button>
                    <button
                      onClick={() => shareInvoice("copy")}
                      className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-[#FAF9F6] text-left font-medium"
                    >
                      <Copy className="w-4 h-4 text-[#6E6D68]" /> {copied ? "Copied!" : "Copy Text"}
                    </button>
                    {typeof navigator !== "undefined" && !!navigator.share && (
                      <button
                        onClick={() => shareInvoice("native")}
                        className="w-full flex items-center gap-2 px-3.5 py-2.5 hover:bg-[#FAF9F6] text-left font-medium border-t border-[#E6E2D8]"
                      >
                        <Share2 className="w-4 h-4 text-brand-accent" /> More Options…
                      </button>
                    )}
                  </div>
                )}
              </div>

              <button
                onClick={printInvoice}
                className="px-5 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-2 hover:bg-brand-primary/90"
              >
                <Printer className="w-4 h-4 text-brand-accentBright" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
