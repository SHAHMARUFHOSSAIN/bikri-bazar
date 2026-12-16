"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  ShoppingBag,
  Users,
  Package,
  AlertTriangle,
  DollarSign,
  CheckCircle2,
  Clock,
  XCircle,
  RotateCcw,
  RefreshCw,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function OverviewDashboard({ onNavigateTab }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartRange, setChartRange] = useState("daily"); // daily | weekly | monthly | yearly
  const [error, setError] = useState("");

  const fetchAnalytics = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/dashboard");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to load dashboard");
      setData(json);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-3xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10" />
          ))}
        </div>
        <div className="h-72 rounded-3xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 rounded-3xl bg-white dark:bg-[#16181D] border border-rose-200 text-center space-y-3">
        <AlertTriangle className="w-8 h-8 text-rose-500 mx-auto" />
        <p className="text-sm font-semibold">{error}</p>
        <button
          onClick={fetchAnalytics}
          className="px-5 py-2 rounded-full bg-brand-primary text-white text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  const k = data?.kpis || {};
  const series = data?.analytics?.[chartRange] || [];
  const maxRev = Math.max(1, ...series.map((s) => Number(s.revenue || 0)));

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent block">
            REAL-TIME MYSQL ANALYTICS
          </span>
          <h2 className="font-editorial text-xl sm:text-2xl font-bold">
            Store Performance & Financial Summary
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigateTab?.("analytics")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <span>Live Visitors & Ad Ratio</span>
          </button>
          <button
            onClick={fetchAnalytics}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E6E2D8] dark:border-white/15 bg-white dark:bg-[#16181D] text-xs font-semibold hover:border-brand-primary transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Live Data</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Total Revenue</span>
            <DollarSign className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2 text-brand-primary dark:text-white">
            {formatPrice(k.totalRevenue || 0)}
          </div>
          <span className="text-[10px] text-[#6E6D68] mt-1 block">{k.totalSales || 0} completed/active sales</span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Net Profit (P&L)</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className={`font-editorial text-2xl font-bold mt-2 ${(k.totalProfit || 0) >= 0 ? "text-emerald-700 dark:text-emerald-400" : "text-rose-600"}`}>
            {formatPrice(k.totalProfit || 0)}
          </div>
          <span className="text-[10px] text-[#6E6D68] mt-1 block">
            COGS: {formatPrice(k.totalCOGS || 0)} • Exp: {formatPrice(k.totalExpenses || 0)}
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{k.totalOrders || 0}</div>
          <span className="text-[10px] text-[#6E6D68] mt-1 block">
            {k.pending || 0} Pending • {k.processing || 0} Processing
          </span>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Customers</span>
            <Users className="w-4 h-4 text-blue-600" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{k.totalCustomers || 0}</div>
          <button
            onClick={() => onNavigateTab("customers")}
            className="text-[10px] text-brand-accent font-semibold mt-1 inline-flex items-center gap-0.5 hover:underline"
          >
            View CRM <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Catalog Products</span>
            <Package className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">{k.totalProducts || 0}</div>
          <button
            onClick={() => onNavigateTab("products")}
            className="text-[10px] text-brand-accent font-semibold mt-1 inline-flex items-center gap-0.5 hover:underline"
          >
            Manage SKU <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>

        <div className="bg-white dark:bg-[#16181D] rounded-2xl p-5 border border-[#E6E2D8] dark:border-white/10">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6D68]">
            <span>Stock Alerts</span>
            <AlertTriangle className={`w-4 h-4 ${(k.lowStockCount + k.outOfStockCount) > 0 ? "text-rose-500" : "text-emerald-600"}`} />
          </div>
          <div className="font-editorial text-2xl font-bold mt-2">
            {k.lowStockCount || 0} Low / {k.outOfStockCount || 0} Out
          </div>
          <button
            onClick={() => onNavigateTab("inventory")}
            className="text-[10px] text-rose-600 font-semibold mt-1 inline-flex items-center gap-0.5 hover:underline"
          >
            Restock Now <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Order Status Breakdown Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Pending Orders", val: k.pending || 0, icon: Clock, color: "text-amber-600 bg-amber-50 dark:bg-amber-950/30" },
          { label: "Processing / Shipped", val: k.processing || 0, icon: RefreshCw, color: "text-blue-600 bg-blue-50 dark:bg-blue-950/30" },
          { label: "Completed / Delivered", val: k.completed || 0, icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30" },
          { label: "Cancelled Orders", val: k.cancelled || 0, icon: XCircle, color: "text-rose-600 bg-rose-50 dark:bg-rose-950/30" },
          { label: "Returned / Refunded", val: k.refunded || 0, icon: RotateCcw, color: "text-purple-600 bg-purple-50 dark:bg-purple-950/30" },
        ].map((st) => {
          const Icon = st.icon;
          return (
            <button
              key={st.label}
              onClick={() => onNavigateTab("orders")}
              className="p-3.5 rounded-2xl bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10 flex items-center gap-3 text-left hover:border-brand-primary/40 transition-colors"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${st.color}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-lg font-bold leading-none">{st.val}</div>
                <div className="text-[10px] text-[#6E6D68] mt-1">{st.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Analytics Charts + Revenue vs Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-editorial text-lg font-bold">Sales & Profit Analytics</h3>
              <p className="text-[11px] text-[#6E6D68]">Calculated directly from database Order & COGS records</p>
            </div>
            <div className="flex gap-1 bg-[#FAF9F6] dark:bg-white/5 p-1 rounded-full border border-[#E6E2D8] dark:border-white/10 text-[11px] font-semibold">
              {["daily", "weekly", "monthly", "yearly"].map((r) => (
                <button
                  key={r}
                  onClick={() => setChartRange(r)}
                  className={`px-3 py-1 rounded-full capitalize transition-colors ${
                    chartRange === r ? "bg-brand-primary text-white" : "text-[#6E6D68] hover:text-[#0C0D10] dark:hover:text-white"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-52 flex items-end gap-2 sm:gap-4 pt-6 border-b border-[#E6E2D8] dark:border-white/10 pb-2">
            {series.map((pt, idx) => {
              const revPct = Math.max(4, Math.round((Number(pt.revenue || 0) / maxRev) * 100));
              const profPct = Math.max(2, Math.round((Math.max(0, Number(pt.profit || 0)) / maxRev) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                  <div className="w-full flex items-end justify-center gap-1 h-40">
                    <div
                      style={{ height: `${revPct}%` }}
                      className="w-3 sm:w-5 rounded-t-md bg-brand-primary/85 dark:bg-brand-accentBright transition-all relative"
                      title={`Revenue: ${formatPrice(pt.revenue || 0)} (${pt.orders} orders)`}
                    />
                    <div
                      style={{ height: `${profPct}%` }}
                      className="w-2 sm:w-3 rounded-t-md bg-emerald-500/85 transition-all"
                      title={`Gross Profit: ${formatPrice(pt.profit || 0)}`}
                    />
                  </div>
                  <span className="text-[10px] font-medium text-[#6E6D68] truncate max-w-full">
                    {pt.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-5 text-[11px] text-[#6E6D68]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-brand-primary dark:bg-brand-accentBright" /> Revenue
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" /> Gross Order Profit
            </span>
          </div>
        </div>

        {/* Revenue vs Expenses & Best Categories */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
            <h3 className="font-editorial text-base font-bold">Revenue vs Expenses (P&L)</h3>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Gross Revenue</span>
                <span className="font-bold">{formatPrice(k.totalRevenue || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Cost of Goods (COGS)</span>
                <span className="font-semibold text-amber-600">- {formatPrice(k.totalCOGS || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Operational Expenses</span>
                <span className="font-semibold text-rose-600">- {formatPrice(k.totalExpenses || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6E6D68]">Processed Refunds</span>
                <span className="font-semibold text-rose-600">- {formatPrice(k.totalRefundedAmount || 0)}</span>
              </div>
              <div className="pt-2.5 border-t border-[#E6E2D8] dark:border-white/10 flex justify-between font-bold text-sm">
                <span>Net Business Profit</span>
                <span className="text-emerald-600">{formatPrice(k.totalProfit || 0)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-3">
            <h3 className="font-editorial text-base font-bold flex items-center gap-2">
              <Layers className="w-4 h-4 text-brand-accent" />
              <span>Best Performing Categories</span>
            </h3>
            {(data?.bestCategories || []).length === 0 ? (
              <p className="text-xs text-[#6E6D68]">No sales recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data.bestCategories.map((c, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <span className="font-medium truncate max-w-[160px]">{c.category}</span>
                    <span className="font-bold">{formatPrice(c.revenue)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Tables: Top Selling Products + Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-base font-bold">Recent Orders</h3>
            <button onClick={() => onNavigateTab("orders")} className="text-xs font-semibold text-brand-accent hover:underline">
              All Orders →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E6E2D8] dark:border-white/10 text-[10px] uppercase text-[#6E6D68]">
                <tr>
                  <th className="pb-2.5">Order</th>
                  <th className="pb-2.5">Customer</th>
                  <th className="pb-2.5">Total</th>
                  <th className="pb-2.5">Payment</th>
                  <th className="pb-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D8]/50 dark:divide-white/5">
                {(data?.recentOrders || []).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 font-mono font-bold">{o.orderNumber}</td>
                    <td className="py-3">{o.customerName}</td>
                    <td className="py-3 font-bold">{formatPrice(o.total)}</td>
                    <td className="py-3 text-[11px]">{o.paymentStatus}</td>
                    <td className="py-3">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-primary/10 dark:bg-white/10">
                        {o.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#16181D] rounded-3xl p-6 border border-[#E6E2D8] dark:border-white/10 space-y-4">
          <h3 className="font-editorial text-base font-bold">Top Selling Products & Stock Alerts</h3>
          <div className="space-y-2.5">
            {(data?.topSellingProducts || []).slice(0, 4).map((p, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5">
                <div className="min-w-0 pr-2">
                  <div className="font-semibold truncate">{p.name}</div>
                  <div className="text-[10px] text-[#6E6D68]">{p.unitsSold} units sold</div>
                </div>
                <span className="font-bold shrink-0">{formatPrice(p.revenue)}</span>
              </div>
            ))}
          </div>

          {((data?.alerts?.lowStockProducts || []).length > 0 || (data?.alerts?.outOfStockProducts || []).length > 0) && (
            <div className="pt-2 border-t border-[#E6E2D8] dark:border-white/10 space-y-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-rose-600 block">
                Inventory Action Required
              </span>
              {[...(data.alerts.outOfStockProducts || []), ...(data.alerts.lowStockProducts || [])].slice(0, 3).map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs text-rose-700 dark:text-rose-400">
                  <span className="truncate max-w-[200px]">{item.name}</span>
                  <span className="font-mono font-bold">{item.stock} left</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
