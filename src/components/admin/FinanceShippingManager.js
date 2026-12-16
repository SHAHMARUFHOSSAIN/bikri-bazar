"use client";

import { useState, useEffect } from "react";
import { CreditCard, Truck, BarChart3, CheckCircle2, XCircle, Download, Printer, Plus } from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function FinanceShippingManager({ initialSection = "payments", onToast }) {
  const [section, setSection] = useState(initialSection); // payments | shipping | reports
  const [payData, setPayData] = useState({ gateways: [], transactions: [], refunds: [] });
  const [shipData, setShipData] = useState({ methods: [], couriers: [], shipments: [] });
  const [repData, setRepData] = useState({ summary: {}, orders: [], expenses: [], inventoryReport: {} });
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "MARKETING", amount: "", notes: "" });
  const [sfConfig, setSfConfig] = useState({
    apiKey: "",
    secretKey: "",
    isSandbox: true,
    isEnabled: true,
    autoBookMode: "OFF",
    defaultNote: "",
    hasCredentials: false,
    apiKeyPreview: "",
  });
  const [savingSf, setSavingSf] = useState(false);
  const [testingSf, setTestingSf] = useState(false);
  const [sfTestResult, setSfTestResult] = useState(null);

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const loadData = async () => {
    if (section === "payments") {
      const res = await fetch("/api/payments?scope=admin");
      if (res.ok) setPayData(await res.json());
    } else if (section === "shipping") {
      const res = await fetch("/api/shipping?scope=admin");
      if (res.ok) {
        const json = await res.json();
        setShipData(json);
        const sf = (json.couriers || []).find((c) => c.code === "STEADFAST");
        if (sf) {
          setSfConfig((prev) => ({
            ...prev,
            isSandbox: Boolean(sf.isSandbox),
            isEnabled: Boolean(sf.isEnabled),
            autoBookMode: sf.configMeta?.autoBookMode || "OFF",
            defaultNote: sf.configMeta?.defaultNote || "",
            hasCredentials: Boolean(sf.configMeta?.hasApiKey && sf.configMeta?.hasSecretKey),
            apiKeyPreview: sf.configMeta?.apiKeyPreview || "",
          }));
        }
      }
    } else if (section === "reports") {
      const qs = new URLSearchParams();
      if (dateFrom) qs.set("from", dateFrom);
      if (dateTo) qs.set("to", dateTo);
      const res = await fetch(`/api/reports?${qs.toString()}`);
      if (res.ok) setRepData(await res.json());
    }
  };

  useEffect(() => {
    loadData();
  }, [section, dateFrom, dateTo]);

  const toggleGateway = async (gw) => {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle_gateway", gatewayId: gw.id, isEnabled: !gw.isEnabled }),
    });
    if (res.ok) {
      onToast?.(`${gw.name} ${gw.isEnabled ? "disabled" : "enabled"}`, "success");
      loadData();
    }
  };

  const verifyTxn = async (txnId, approve) => {
    const res = await fetch("/api/payments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "verify_transaction", transactionId: txnId, approve }),
    });
    if (res.ok) {
      onToast?.(approve ? "Transaction verified & marked PAID" : "Transaction marked FAILED", "success");
      loadData();
    }
  };

  const saveShippingRate = async (m, baseFee) => {
    const res = await fetch("/api/shipping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "upsert_method", ...m, baseFee: Number(baseFee) }),
    });
    if (res.ok) {
      onToast?.(`Updated ${m.name} rate`, "success");
      loadData();
    }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(expenseForm),
    });
    if (res.ok) {
      onToast?.("Operational expense recorded", "success");
      setExpenseForm({ title: "", category: "MARKETING", amount: "", notes: "" });
      loadData();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "payments", label: "Payments, Gateways & Refunds", icon: CreditCard },
          { id: "shipping", label: "Shipping Zones & Courier Shipments", icon: Truck },
          { id: "reports", label: "Financial P&L, Tax & Export Reports", icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSection(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 ${
                section === t.id ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* PAYMENTS & REFUNDS */}
      {section === "payments" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {payData.gateways.map((gw) => (
              <div key={gw.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <strong className="text-sm">{gw.name}</strong>
                  <button
                    onClick={() => toggleGateway(gw)}
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${gw.isEnabled ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-700"}`}
                  >
                    {gw.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
                <p className="text-[11px] text-[#6E6D68]">{gw.nameBn}</p>
                <span className="text-[10px] font-mono text-brand-accent block">Mode: {gw.isSandbox ? "SANDBOX" : "LIVE"}</span>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-[#16181D] rounded-3xl border overflow-hidden">
            <div className="p-4 border-b font-editorial font-bold text-sm">Transaction Verification Ledger</div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b text-[10px] uppercase text-[#6E6D68]">
                  <tr>
                    <th className="px-4 py-3">Order</th>
                    <th className="px-4 py-3">Gateway</th>
                    <th className="px-4 py-3">Reference</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Verify</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D8]/50">
                  {payData.transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td className="px-4 py-3 font-mono font-bold">{tx.order?.orderNumber}</td>
                      <td className="px-4 py-3">{tx.gatewayCode}</td>
                      <td className="px-4 py-3 font-mono text-[11px]">{tx.transactionRef || "Pending Ref"}</td>
                      <td className="px-4 py-3 font-bold">{formatPrice(tx.amount)}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${tx.status === "VERIFIED" ? "bg-emerald-100 text-emerald-800" : tx.status === "FAILED" ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-800"}`}>
                          {tx.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right space-x-1">
                        {tx.status === "PENDING" && (
                          <>
                            <button onClick={() => verifyTxn(tx.id, true)} className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Verify</button>
                            <button onClick={() => verifyTxn(tx.id, false)} className="px-2.5 py-1 rounded bg-rose-600 text-white text-[10px] font-bold inline-flex items-center gap-1"><XCircle className="w-3 h-3" /> Fail</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SHIPPING & COURIERS */}
      {section === "shipping" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shipData.methods.map((m) => (
              <div key={m.id} className="p-5 rounded-3xl bg-white dark:bg-[#16181D] border space-y-2 text-xs">
                <div className="font-bold text-sm">{m.nameBn} ({m.name})</div>
                <div className="text-[11px] text-[#6E6D68]">ETA: {m.estimatedDays}</div>
                <div className="flex items-center gap-2 pt-2">
                  <span>Fee (৳):</span>
                  <input
                    type="number"
                    defaultValue={m.baseFee}
                    onBlur={(e) => saveShippingRate(m, e.target.value)}
                    className="w-24 px-3 py-1.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-bold"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {shipData.couriers.map((c) => (
              <div key={c.id} className="p-5 rounded-3xl bg-white dark:bg-[#16181D] border space-y-1 text-xs">
                <div className="flex justify-between font-bold text-sm">
                  <span>{c.name}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${c.isSandbox ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                    {c.isSandbox ? "Sandbox" : "Live API"}
                  </span>
                </div>
                <div className="text-[#6E6D68]">{c.nameBn} • {c.hotline}</div>
                <div className="text-[11px] text-[#6E6D68]">{c.tagline}</div>
              </div>
            ))}
          </div>

          {/* Steadfast Courier Live API & Auto-Book Configuration */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setSavingSf(true);
              try {
                const res = await fetch("/api/shipping", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    action: "save_courier_config",
                    code: "STEADFAST",
                    apiKey: sfConfig.apiKey,
                    secretKey: sfConfig.secretKey,
                    isSandbox: sfConfig.isSandbox,
                    isEnabled: sfConfig.isEnabled,
                    autoBookMode: sfConfig.autoBookMode,
                    defaultNote: sfConfig.defaultNote,
                  }),
                });
                const json = await res.json().catch(() => ({}));
                if (res.ok) {
                  setSfConfig((prev) => ({ ...prev, apiKey: "", secretKey: "" }));
                  onToast?.("Steadfast API & Auto-Booking settings saved!", "success");
                  loadData();
                } else {
                  onToast?.(json.error || "Failed to save Steadfast settings", "error");
                }
              } finally {
                setSavingSf(false);
              }
            }}
            className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E6E2D8] dark:border-white/10">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
                  PACKZY API V1 • AUTO PARCEL ENTRY
                </span>
                <h3 className="font-editorial text-base font-bold">
                  Steadfast Courier Live Auto-Booking Settings
                </h3>
                <p className="text-[11px] text-[#6E6D68] mt-0.5">
                  Paste your Api-Key & Secret-Key from Steadfast Merchant Portal (portal.packzy.com / steadfast.com.bd → API) to auto-create parcels.
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                  !sfConfig.isSandbox && sfConfig.hasCredentials
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-amber-50 text-amber-800 border-amber-200"
                }`}
              >
                {!sfConfig.isSandbox && sfConfig.hasCredentials
                  ? `LIVE (${sfConfig.autoBookMode})`
                  : sfConfig.hasCredentials
                  ? "KEYS SAVED (SANDBOX)"
                  : "NOT CONFIGURED"}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div>
                <label className="font-semibold block mb-1">
                  Steadfast Api-Key{" "}
                  {sfConfig.apiKeyPreview && (
                    <span className="text-[10px] font-mono text-emerald-600">({sfConfig.apiKeyPreview})</span>
                  )}
                </label>
                <input
                  type="text"
                  placeholder={sfConfig.hasCredentials ? "Saved (enter only to replace)" : "Paste Api-Key"}
                  value={sfConfig.apiKey}
                  onChange={(e) => setSfConfig({ ...sfConfig, apiKey: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Steadfast Secret-Key</label>
                <input
                  type="password"
                  placeholder={sfConfig.hasCredentials ? "•••••••••••• (saved)" : "Paste Secret-Key"}
                  value={sfConfig.secretKey}
                  onChange={(e) => setSfConfig({ ...sfConfig, secretKey: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono"
                />
              </div>

              <div>
                <label className="font-semibold block mb-1">Auto-Book Timing</label>
                <select
                  value={sfConfig.autoBookMode}
                  onChange={(e) => setSfConfig({ ...sfConfig, autoBookMode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-semibold"
                >
                  <option value="OFF">Manual Click Only</option>
                  <option value="ON_CONFIRM">Auto-Book When Confirmed (Recommended)</option>
                  <option value="ON_ORDER">Auto-Book Immediately on Customer Order</option>
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-1">API Mode</label>
                <select
                  value={sfConfig.isSandbox ? "SANDBOX" : "LIVE"}
                  onChange={(e) => setSfConfig({ ...sfConfig, isSandbox: e.target.value === "SANDBOX" })}
                  className="w-full px-3.5 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-semibold"
                >
                  <option value="SANDBOX">Sandbox (Test Tracking Only)</option>
                  <option value="LIVE">Live API (Real Steadfast Consignment)</option>
                </select>
              </div>
            </div>

            {sfTestResult && (
              <div
                className={`p-3 rounded-xl border text-xs font-semibold ${
                  sfTestResult.ok
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                {sfTestResult.message}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <input
                type="text"
                placeholder="Optional default courier note (e.g. Call before delivery / Open box allowed)"
                value={sfConfig.defaultNote}
                onChange={(e) => setSfConfig({ ...sfConfig, defaultNote: e.target.value })}
                className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5"
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={testingSf}
                  onClick={async () => {
                    setTestingSf(true);
                    setSfTestResult(null);
                    try {
                      const res = await fetch("/api/shipping", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          action: "test_steadfast",
                          apiKey: sfConfig.apiKey,
                          secretKey: sfConfig.secretKey,
                        }),
                      });
                      const json = await res.json().catch(() => ({}));
                      if (res.ok && json.success) {
                        setSfTestResult({
                          ok: true,
                          message: `Steadfast Connected! Current Balance: ৳${json.currentBalance ?? 0}`,
                        });
                      } else {
                        setSfTestResult({
                          ok: false,
                          message: `Steadfast Error: ${json.error || "Connection failed"}`,
                        });
                      }
                    } finally {
                      setTestingSf(false);
                    }
                  }}
                  className="px-4 py-2.5 rounded-full border border-[#E6E2D8] dark:border-white/15 font-semibold hover:border-brand-primary disabled:opacity-60"
                >
                  {testingSf ? "Testing..." : "Test Connection"}
                </button>
                <button
                  type="submit"
                  disabled={savingSf}
                  className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold hover:opacity-90 disabled:opacity-60"
                >
                  {savingSf ? "Saving..." : "Save Steadfast Settings"}
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white dark:bg-[#16181D] rounded-3xl border overflow-hidden">
            <div className="p-4 border-b font-editorial font-bold text-sm">Active Shipments & Tracking Consignments</div>
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b text-[10px] uppercase text-[#6E6D68]">
                <tr>
                  <th className="px-4 py-3">Tracking #</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Courier</th>
                  <th className="px-4 py-3">COD Amount</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D8]/50">
                {shipData.shipments.map((s) => (
                  <tr key={s.id}>
                    <td className="px-4 py-3 font-mono font-bold">{s.trackingNumber}</td>
                    <td className="px-4 py-3">{s.order?.orderNumber} ({s.order?.district})</td>
                    <td className="px-4 py-3">{s.courierName}</td>
                    <td className="px-4 py-3 font-bold">{formatPrice(s.codAmount)}</td>
                    <td className="px-4 py-3">{s.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REPORTS & P&L */}
      {section === "reports" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-[#16181D] p-4 rounded-2xl border text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold">Date Filter:</span>
              <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="px-3 py-1.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <span>to</span>
              <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="px-3 py-1.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <div className="flex gap-2">
              <a href={`/api/reports?type=sales&format=csv&from=${dateFrom}&to=${dateTo}`} className="px-3.5 py-2 rounded-full border font-semibold inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Sales CSV</a>
              <a href={`/api/reports?type=inventory&format=csv`} className="px-3.5 py-2 rounded-full border font-semibold inline-flex items-center gap-1.5"><Download className="w-3.5 h-3.5" /> Inventory CSV</a>
              <button onClick={() => window.print()} className="px-3.5 py-2 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" /> Print / PDF</button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border">
              <span className="text-[#6E6D68]">Gross Sales</span>
              <div className="font-editorial text-2xl font-bold mt-1">{formatPrice(repData.summary?.grossSales || 0)}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border">
              <span className="text-[#6E6D68]">Discounts + Refunds</span>
              <div className="font-editorial text-2xl font-bold mt-1 text-amber-600">{formatPrice((repData.summary?.totalDiscounts || 0) + (repData.summary?.totalRefunds || 0))}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border">
              <span className="text-[#6E6D68]">COGS + Operational Expenses</span>
              <div className="font-editorial text-2xl font-bold mt-1 text-rose-600">{formatPrice((repData.summary?.totalCOGS || 0) + (repData.summary?.totalExpenses || 0))}</div>
            </div>
            <div className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border">
              <span className="text-[#6E6D68]">Net Profit ({repData.summary?.profitMarginPercent || 0}%)</span>
              <div className="font-editorial text-2xl font-bold mt-1 text-emerald-600">{formatPrice(repData.summary?.netProfit || 0)}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form onSubmit={addExpense} className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit">
              <h3 className="font-editorial text-base font-bold">Record Business Expense</h3>
              <input required placeholder="Expense Title (e.g. Facebook Ads, Office Rent)" value={expenseForm.title} onChange={(e) => setExpenseForm({ ...expenseForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <div className="grid grid-cols-2 gap-2">
                <select value={expenseForm.category} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                  <option value="MARKETING">Marketing / Ads</option>
                  <option value="SHIPPING">Shipping & Packaging</option>
                  <option value="SALARY">Staff Salary</option>
                  <option value="OPERATIONS">Operations / Rent</option>
                </select>
                <input type="number" min="1" required placeholder="Amount (৳)" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold"><Plus className="w-3.5 h-3.5 inline mr-1" /> Log Expense</button>
            </form>

            <div className="lg:col-span-7 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs">
              <h3 className="font-editorial text-base font-bold">Inventory Valuation & Recent Expenses</h3>
              <div className="grid grid-cols-2 gap-3 p-3 rounded-2xl bg-[#FAF9F6] dark:bg-white/5 border">
                <div><span className="text-[#6E6D68]">Stock Cost Value:</span> <strong className="block text-sm">{formatPrice(repData.inventoryReport?.inventoryCostValuation || 0)}</strong></div>
                <div><span className="text-[#6E6D68]">Stock Retail Value:</span> <strong className="block text-sm">{formatPrice(repData.inventoryReport?.inventoryRetailValuation || 0)}</strong></div>
              </div>
              <div className="space-y-1.5 max-h-48 overflow-y-auto">
                {(repData.expenses || []).map((ex) => (
                  <div key={ex.id} className="flex justify-between p-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5">
                    <span><strong>{ex.title}</strong> ({ex.category})</span>
                    <span className="font-bold text-rose-600">-{formatPrice(ex.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
