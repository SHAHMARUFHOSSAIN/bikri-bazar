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
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

const ORDER_STATUSES = [
  "ALL", "NEW", "PENDING", "CONFIRMED", "PROCESSING", "PACKED",
  "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED", "REFUNDED",
];

export default function OrdersEnterpriseManager({ onToast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [detailOrder, setDetailOrder] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [noteInput, setNoteInput] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?status=${statusFilter}&q=${encodeURIComponent(q)}&limit=100`);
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
  }, [statusFilter, q]);

  const updateOrderStatus = async (orderNumber, status) => {
    const res = await fetch(`/api/orders/${orderNumber}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const json = await res.json();
      onToast?.(`Order ${orderNumber} updated to ${status}`, "success");
      if (detailOrder?.orderNumber === orderNumber) setDetailOrder(json.order);
      loadOrders();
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
      onToast?.(`Booked ${courierCode}: Tracking ${data.shipment.trackingNumber}`, "success");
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
    if (res.ok) {
      onToast?.(`Updated ${selectedIds.length} orders to ${status}`, "success");
      setSelectedIds([]);
      loadOrders();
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
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search Order #, Customer Name, Phone, Tracking..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs focus:outline-none focus:border-brand-primary"
          />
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
                        <button onClick={() => setDetailOrder(o)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Order Timeline & Notes">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={() => setInvoiceOrder(o)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="Print / PDF Invoice">
                          <Printer className="w-4 h-4 text-brand-accent" />
                        </button>
                        <button onClick={() => initiateRefund(o)} className="p-1.5 rounded-lg hover:bg-purple-50 text-purple-600" title="Refund Order">
                          <RotateCcw className="w-4 h-4" />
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
              <button onClick={() => setDetailOrder(null)} className="p-1.5 rounded-full hover:bg-stone-100"><X className="w-5 h-5" /></button>
            </div>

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

            {/* Items */}
            <div className="space-y-2">
              <strong className="text-[10px] uppercase text-[#6E6D68] block">Order Line Items</strong>
              {(detailOrder.orderItems || []).map((it) => (
                <div key={it.id} className="flex items-center justify-between p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10">
                  <div>
                    <div className="font-semibold">{it.productName}</div>
                    <div className="text-[10px] text-[#6E6D68]">SKU: {it.sku} {it.variantLabel && `• ${it.variantLabel}`} • Qty: {it.quantity}</div>
                  </div>
                  <div className="font-bold">{formatPrice(it.totalPrice)}</div>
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

      {/* PRINTABLE / PDF INVOICE MODAL */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white text-[#0C0D10] rounded-3xl max-w-2xl w-full p-8 shadow-2xl border border-[#E6E2D8]">
            <div className="flex justify-between items-start pb-5 border-b border-[#E6E2D8]">
              <div>
                <h2 className="font-editorial text-2xl font-bold">BIKRI BAZAR</h2>
                <p className="text-[11px] uppercase tracking-widest text-brand-accent font-bold">Tax Invoice & Delivery Slip</p>
              </div>
              <button onClick={() => setInvoiceOrder(null)} className="no-print p-1.5 rounded-full hover:bg-stone-100"><X className="w-5 h-5" /></button>
            </div>

            <div className="py-5 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[#6E6D68] block">Order Reference:</span>
                <strong className="font-mono text-base">{invoiceOrder.orderNumber}</strong>
                <div className="text-[#6E6D68]">Date: {invoiceOrder.date}</div>
              </div>
              <div className="text-right">
                <span className="text-[#6E6D68] block">Billed To:</span>
                <strong>{invoiceOrder.customerName}</strong>
                <div>{invoiceOrder.phone}</div>
                <div className="text-[#6E6D68]">{invoiceOrder.address}, {invoiceOrder.district}</div>
              </div>
            </div>

            <table className="w-full text-left text-xs border-t border-b border-[#E6E2D8]">
              <thead>
                <tr className="text-[10px] uppercase text-[#6E6D68] border-b border-[#E6E2D8]">
                  <th className="py-2">Item</th>
                  <th className="py-2 text-center">Qty</th>
                  <th className="py-2 text-right">Unit</th>
                  <th className="py-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D8]/50">
                {(invoiceOrder.orderItems || []).map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5 font-medium">{it.productName}</td>
                    <td className="py-2.5 text-center">{it.quantity}</td>
                    <td className="py-2.5 text-right">{formatPrice(it.unitPrice)}</td>
                    <td className="py-2.5 text-right font-bold">{formatPrice(it.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="py-4 space-y-1 text-xs max-w-xs ml-auto">
              <div className="flex justify-between"><span>Subtotal:</span><span>{formatPrice(invoiceOrder.subtotal)}</span></div>
              {invoiceOrder.discountAmount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount:</span><span>-{formatPrice(invoiceOrder.discountAmount)}</span></div>}
              {invoiceOrder.taxAmount > 0 && <div className="flex justify-between"><span>VAT/Tax:</span><span>{formatPrice(invoiceOrder.taxAmount)}</span></div>}
              <div className="flex justify-between"><span>Shipping:</span><span>{formatPrice(invoiceOrder.shippingFee || 0)}</span></div>
              <div className="flex justify-between font-bold text-base pt-2 border-t border-[#E6E2D8]">
                <span>Grand Total:</span><span>{formatPrice(invoiceOrder.total)}</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E6E2D8] flex justify-end gap-3 no-print">
              <button onClick={() => setInvoiceOrder(null)} className="px-5 py-2 rounded-full border text-xs font-semibold">Close</button>
              <button onClick={() => window.print()} className="px-6 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold inline-flex items-center gap-2">
                <Printer className="w-4 h-4 text-brand-accentBright" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
