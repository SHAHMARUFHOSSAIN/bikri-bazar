"use client";

import { useState, useEffect } from "react";
import { Search, ShieldBan, ShieldCheck, Crown, Eye, MessageSquare, X } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function CustomersEnterpriseManager({ onToast }) {
  const [customers, setCustomers] = useState([]);
  const [guests, setGuests] = useState([]);
  const [viewMode, setViewMode] = useState("registered"); // registered | guests
  const [groupFilter, setGroupFilter] = useState("ALL");
  const [q, setQ] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [noteText, setNoteText] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/customers?group=${groupFilter}&q=${encodeURIComponent(q)}`);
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

  const patchCustomer = async (payload, msg) => {
    const res = await fetch("/api/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      onToast?.(msg, "success");
      load();
      if (selectedCustomer?.id === payload.customerId) {
        setSelectedCustomer(null);
      }
    }
  };

  const activeList = viewMode === "registered" ? customers : guests;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode("registered")}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${viewMode === "registered" ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"}`}
          >
            Registered Customers ({customers.length})
          </button>
          <button
            onClick={() => setViewMode("guests")}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${viewMode === "guests" ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"}`}
          >
            Guest Checkout Customers ({guests.length})
          </button>
        </div>

        <div className="flex gap-2">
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
          {viewMode === "registered" && (
            <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} className="px-3 py-2 rounded-xl bg-white dark:bg-[#16181D] border text-xs font-semibold">
              <option value="ALL">All Segments</option>
              <option value="VIP">VIP Members</option>
              <option value="REGULAR">Regular</option>
              <option value="WHOLESALE">Wholesale</option>
            </select>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b text-[10px] uppercase text-[#6E6D68]">
              <tr>
                <th className="px-4 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Total Spending</th>
                <th className="px-4 py-3.5">Group / VIP</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D8]/50">
              {loading ? (
                <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">Loading customers...</td></tr>
              ) : activeList.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-[#6E6D68]">No customers found.</td></tr>
              ) : (
                activeList.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAF9F6]/60 dark:hover:bg-white/5">
                    <td className="px-4 py-3 font-semibold">{c.name}</td>
                    <td className="px-4 py-3 text-[#6E6D68]">
                      <div>{c.phone}</div>
                      <div className="text-[10px]">{c.email}</div>
                    </td>
                    <td className="px-4 py-3 font-bold">{c.ordersCount}</td>
                    <td className="px-4 py-3 font-bold text-brand-primary dark:text-brand-accentBright">{formatPrice(c.totalSpent)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${c.customerGroup === "VIP" ? "bg-amber-100 text-amber-800" : "bg-stone-100 text-stone-700"}`}>
                        {c.customerGroup === "VIP" && <Crown className="w-3 h-3" />}
                        {c.customerGroup}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.isBlocked ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {c.isBlocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-1">
                      <button onClick={() => setSelectedCustomer(c)} className="p-1.5 rounded-lg hover:bg-stone-100 dark:hover:bg-white/10" title="View Profile">
                        <Eye className="w-4 h-4" />
                      </button>
                      {!c.isGuest && (
                        <button
                          onClick={() => patchCustomer({ customerId: c.id, isBlocked: !c.isBlocked }, c.isBlocked ? "Customer unblocked" : "Customer blocked")}
                          className={`p-1.5 rounded-lg ${c.isBlocked ? "text-emerald-600" : "text-rose-500"}`}
                          title={c.isBlocked ? "Unblock" : "Block"}
                        >
                          {c.isBlocked ? <ShieldCheck className="w-4 h-4" /> : <ShieldBan className="w-4 h-4" />}
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#16181D] rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border space-y-5 text-xs">
            <div className="flex justify-between items-center pb-3 border-b">
              <div>
                <h3 className="font-editorial text-xl font-bold">{selectedCustomer.name}</h3>
                <p className="text-[#6E6D68]">{selectedCustomer.phone} • {selectedCustomer.email || "Guest Checkout"}</p>
              </div>
              <button onClick={() => setSelectedCustomer(null)}><X className="w-5 h-5" /></button>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Total Spent</span>
                <strong className="text-base">{formatPrice(selectedCustomer.totalSpent)}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Loyalty Points</span>
                <strong className="text-base">{selectedCustomer.loyaltyPoints}</strong>
              </div>
              <div className="p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <span className="text-[10px] text-[#6E6D68] block">Store Credit</span>
                <strong className="text-base">{formatPrice(selectedCustomer.storeCredit)}</strong>
              </div>
            </div>

            {!selectedCustomer.isGuest && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">Assign Segment:</span>
                {["REGULAR", "VIP", "WHOLESALE"].map((g) => (
                  <button
                    key={g}
                    onClick={() => patchCustomer({ customerId: selectedCustomer.id, customerGroup: g }, `Customer group set to ${g}`)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold ${selectedCustomer.customerGroup === g ? "bg-brand-primary text-white" : "border"}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <strong className="text-[10px] uppercase text-[#6E6D68] block">Recent Purchase History</strong>
              {(selectedCustomer.recentOrders || []).map((o) => (
                <div key={o.id} className="flex justify-between p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5">
                  <span className="font-mono font-bold">{o.orderNumber}</span>
                  <span>{o.status}</span>
                  <span className="font-bold">{formatPrice(o.total)}</span>
                </div>
              ))}
            </div>

            {!selectedCustomer.isGuest && (
              <div className="space-y-2 pt-2 border-t">
                <strong className="text-[10px] uppercase text-[#6E6D68] flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5" /> Customer Notes</strong>
                {(selectedCustomer.notes || []).map((n) => (
                  <div key={n.id} className="p-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 text-[11px]">{n.note}</div>
                ))}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!noteText.trim()) return;
                    patchCustomer({ action: "add_note", customerId: selectedCustomer.id, note: noteText }, "Customer note added");
                    setNoteText("");
                  }}
                  className="flex gap-2"
                >
                  <input value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Add internal CRM note..." className="flex-1 px-3 py-2 rounded-full border bg-[#FAF9F6] dark:bg-white/5" />
                  <button type="submit" className="px-4 py-2 rounded-full bg-brand-primary text-white font-semibold">Save</button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
