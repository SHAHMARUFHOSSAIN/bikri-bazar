"use client";

import { useState, useEffect } from "react";
import {
  AlertTriangle,
  ArrowLeftRight,
  Building2,
  ClipboardList,
  PackageCheck,
  Plus,
  Truck,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

export default function InventoryEnterpriseManager({ onToast }) {
  const [subTab, setSubTab] = useState("stock"); // stock | warehouses | suppliers | po | movements
  const [data, setData] = useState({ products: [], warehouses: [], suppliers: [], purchaseOrders: [], movements: [], alerts: {} });
  const [loading, setLoading] = useState(true);

  // Forms
  const [adjustForm, setAdjustForm] = useState({ productId: "", action: "STOCK_IN", quantity: 10, reason: "" });
  const [transferForm, setTransferForm] = useState({ productId: "", fromWarehouseId: "", toWarehouseId: "", quantity: 5, reason: "" });
  const [whForm, setWhForm] = useState({ name: "", code: "", location: "", managerName: "", phone: "" });
  const [supForm, setSupForm] = useState({ name: "", contactPerson: "", phone: "", email: "", address: "" });
  const [poForm, setPoForm] = useState({ supplierId: "", warehouseId: "", productId: "", quantity: 20, unitCost: 500, notes: "" });

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/inventory");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const postInventory = async (payload, successMsg) => {
    const res = await fetch("/api/inventory", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (res.ok) {
      onToast?.(successMsg, "success");
      load();
    } else {
      onToast?.(json.error || "Operation failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "stock", label: `Stock & Alerts (${data.alerts?.lowStockCount || 0} Low / ${data.alerts?.outOfStockCount || 0} Out)`, icon: AlertTriangle },
          { id: "warehouses", label: `Warehouses & Transfers (${data.warehouses.length})`, icon: Building2 },
          { id: "suppliers", label: `Suppliers (${data.suppliers.length})`, icon: Truck },
          { id: "po", label: `Purchase Orders (${data.purchaseOrders.length})`, icon: PackageCheck },
          { id: "movements", label: "Stock Movement Ledger", icon: ClipboardList },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                subTab === t.id ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border border-[#E6E2D8] dark:border-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. STOCK & ADJUSTMENTS */}
      {subTab === "stock" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postInventory(adjustForm, "Stock movement recorded in MySQL");
            }}
            className="lg:col-span-4 bg-white dark:bg-[#16181D] p-6 rounded-3xl border border-[#E6E2D8] dark:border-white/10 space-y-3 text-xs h-fit"
          >
            <h3 className="font-editorial text-base font-bold">Stock In / Out / Damaged</h3>
            <select required value={adjustForm.productId} onChange={(e) => setAdjustForm({ ...adjustForm, productId: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border">
              <option value="">Select Product...</option>
              {data.products.map((p) => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}
            </select>
            <select value={adjustForm.action} onChange={(e) => setAdjustForm({ ...adjustForm, action: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border font-semibold">
              <option value="STOCK_IN">Stock In (+ Add Inventory)</option>
              <option value="STOCK_OUT">Stock Out (- Remove Inventory)</option>
              <option value="DAMAGED">Damaged / Defective (- Write-off)</option>
              <option value="ADJUSTMENT">Manual Stock Adjustment</option>
            </select>
            <input type="number" required min="1" placeholder="Quantity" value={adjustForm.quantity} onChange={(e) => setAdjustForm({ ...adjustForm, quantity: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border" />
            <input type="text" placeholder="Reason / Reference Note" value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} className="w-full px-3 py-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5 border" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Record Stock Update</button>
          </form>

          <div className="lg:col-span-8 bg-white dark:bg-[#16181D] rounded-3xl border border-[#E6E2D8] dark:border-white/10 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b border-[#E6E2D8] dark:border-white/10 text-[10px] uppercase text-[#6E6D68]">
                  <tr>
                    <th className="px-4 py-3">SKU / Product</th>
                    <th className="px-4 py-3">Cost Price</th>
                    <th className="px-4 py-3">Total Stock</th>
                    <th className="px-4 py-3">Warehouse Split</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D8]/50 dark:divide-white/5">
                  {loading ? <tr><td colSpan={5} className="p-8 text-center">Loading...</td></tr> : data.products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3">
                        <div className="font-semibold">{p.name}</div>
                        <div className="text-[10px] font-mono text-[#6E6D68]">{p.sku}</div>
                      </td>
                      <td className="px-4 py-3">{formatPrice(p.costPrice || 0)}</td>
                      <td className="px-4 py-3 font-bold text-sm">{p.stock}</td>
                      <td className="px-4 py-3 text-[11px] text-[#6E6D68]">
                        {(p.warehouseStocks || []).map((ws) => `${ws.warehouse.code}: ${ws.quantity}`).join(" | ") || "Default"}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${p.stock <= 0 ? "bg-rose-100 text-rose-700" : p.stock <= (p.lowStockThreshold || 10) ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"}`}>
                          {p.stock <= 0 ? "Out of Stock" : p.stock <= (p.lowStockThreshold || 10) ? "Low Stock" : "Healthy"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. WAREHOUSES & TRANSFERS */}
      {subTab === "warehouses" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form onSubmit={(e) => { e.preventDefault(); postInventory({ action: "CREATE_WAREHOUSE", ...whForm }, "Warehouse created"); }} className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs">
            <h3 className="font-editorial text-base font-bold">Add Warehouse</h3>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Warehouse Name" value={whForm.name} onChange={(e) => setWhForm({ ...whForm, name: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input required placeholder="Code (e.g. CTG-HUB)" value={whForm.code} onChange={(e) => setWhForm({ ...whForm, code: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 uppercase" />
            </div>
            <input placeholder="Location / City" value={whForm.location} onChange={(e) => setWhForm({ ...whForm, location: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <div className="grid grid-cols-2 gap-2">
              <input placeholder="Manager Name" value={whForm.managerName} onChange={(e) => setWhForm({ ...whForm, managerName: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input placeholder="Phone" value={whForm.phone} onChange={(e) => setWhForm({ ...whForm, phone: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-full bg-brand-primary text-white font-semibold"><Plus className="w-3.5 h-3.5 inline mr-1" /> Create Warehouse</button>

            <div className="pt-4 border-t space-y-2">
              {data.warehouses.map((w) => (
                <div key={w.id} className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 flex justify-between">
                  <div><strong>{w.name}</strong> ({w.code})<div className="text-[10px] text-[#6E6D68]">{w.location}</div></div>
                  {w.isDefault && <span className="text-[10px] font-bold text-emerald-600">Default</span>}
                </div>
              ))}
            </div>
          </form>

          <form onSubmit={(e) => { e.preventDefault(); postInventory({ action: "TRANSFER", ...transferForm }, "Stock transferred between warehouses"); }} className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit">
            <h3 className="font-editorial text-base font-bold flex items-center gap-2"><ArrowLeftRight className="w-4 h-4 text-brand-accent" /> Inter-Warehouse Stock Transfer</h3>
            <select required value={transferForm.productId} onChange={(e) => setTransferForm({ ...transferForm, productId: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
              <option value="">Select Product...</option>
              {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select required value={transferForm.fromWarehouseId} onChange={(e) => setTransferForm({ ...transferForm, fromWarehouseId: e.target.value })} className="px-3 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                <option value="">From Warehouse...</option>
                {data.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
              <select required value={transferForm.toWarehouseId} onChange={(e) => setTransferForm({ ...transferForm, toWarehouseId: e.target.value })} className="px-3 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                <option value="">To Warehouse...</option>
                {data.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
              </select>
            </div>
            <input type="number" min="1" required placeholder="Transfer Qty" value={transferForm.quantity} onChange={(e) => setTransferForm({ ...transferForm, quantity: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Transfer Note" value={transferForm.reason} onChange={(e) => setTransferForm({ ...transferForm, reason: e.target.value })} className="w-full px-3 py-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Execute Stock Transfer</button>
          </form>
        </div>
      )}

      {/* 3. SUPPLIERS */}
      {subTab === "suppliers" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={(e) => { e.preventDefault(); postInventory({ action: "CREATE_SUPPLIER", ...supForm }, "Supplier added"); }} className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit">
            <h3 className="font-editorial text-base font-bold">Add Supplier</h3>
            <input required placeholder="Company / Supplier Name *" value={supForm.name} onChange={(e) => setSupForm({ ...supForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Contact Person" value={supForm.contactPerson} onChange={(e) => setSupForm({ ...supForm, contactPerson: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Phone" value={supForm.phone} onChange={(e) => setSupForm({ ...supForm, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Email" value={supForm.email} onChange={(e) => setSupForm({ ...supForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Save Supplier</button>
          </form>
          <div className="lg:col-span-7 space-y-3">
            {data.suppliers.map((s) => (
              <div key={s.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border text-xs">
                <div className="font-bold text-sm">{s.name}</div>
                <div className="text-[#6E6D68]">{s.contactPerson} • {s.phone} • {s.email}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. PURCHASE ORDERS */}
      {subTab === "po" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              postInventory(
                {
                  action: "CREATE_PO",
                  supplierId: poForm.supplierId,
                  warehouseId: poForm.warehouseId,
                  notes: poForm.notes,
                  items: [{ productId: poForm.productId, quantity: poForm.quantity, unitCost: poForm.unitCost }],
                },
                "Purchase Order created"
              );
            }}
            className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit"
          >
            <h3 className="font-editorial text-base font-bold">Create Purchase Order (PO)</h3>
            <select required value={poForm.supplierId} onChange={(e) => setPoForm({ ...poForm, supplierId: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
              <option value="">Select Supplier...</option>
              {data.suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select required value={poForm.warehouseId} onChange={(e) => setPoForm({ ...poForm, warehouseId: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
              <option value="">Destination Warehouse...</option>
              {data.warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <select required value={poForm.productId} onChange={(e) => setPoForm({ ...poForm, productId: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
              <option value="">Product...</option>
              {data.products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input type="number" min="1" required placeholder="Order Qty" value={poForm.quantity} onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input type="number" min="1" required placeholder="Unit Cost (৳)" value={poForm.unitCost} onChange={(e) => setPoForm({ ...poForm, unitCost: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Issue Purchase Order</button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {data.purchaseOrders.map((po) => (
              <div key={po.id} className="p-4 rounded-2xl bg-white dark:bg-[#16181D] border flex items-center justify-between text-xs">
                <div>
                  <div className="font-mono font-bold">{po.poNumber} • {po.supplier?.name}</div>
                  <div className="text-[#6E6D68]">To: {po.warehouse?.name} • Total Cost: {formatPrice(po.totalCost)}</div>
                </div>
                {po.status === "RECEIVED" ? (
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">RECEIVED</span>
                ) : (
                  <button
                    onClick={() => postInventory({ action: "RECEIVE_PO", poId: po.id }, `Received ${po.poNumber} into stock`)}
                    className="px-3.5 py-1.5 rounded-full bg-brand-primary text-white font-semibold text-[11px]"
                  >
                    Mark Received (+Stock)
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. STOCK MOVEMENT LEDGER */}
      {subTab === "movements" && (
        <div className="bg-white dark:bg-[#16181D] rounded-3xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF9F6] dark:bg-white/5 border-b text-[10px] uppercase text-[#6E6D68]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Delta</th>
                  <th className="px-4 py-3">Before → After</th>
                  <th className="px-4 py-3">Reason / Ref</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E2D8]/50">
                {data.movements.map((m) => (
                  <tr key={m.id}>
                    <td className="px-4 py-2.5 text-[11px] text-[#6E6D68]">{new Date(m.createdAt).toLocaleString()}</td>
                    <td className="px-4 py-2.5 font-semibold">{m.product?.name}</td>
                    <td className="px-4 py-2.5 font-mono text-[10px]">{m.type}</td>
                    <td className={`px-4 py-2.5 font-bold ${m.quantityDelta > 0 ? "text-emerald-600" : "text-rose-600"}`}>
                      {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                    </td>
                    <td className="px-4 py-2.5 font-mono">{m.previousStock} → {m.newStock}</td>
                    <td className="px-4 py-2.5 text-[#6E6D68]">{m.reason} {m.referenceId && `(${m.referenceId})`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
