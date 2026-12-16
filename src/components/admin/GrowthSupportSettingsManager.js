"use client";

import { useState, useEffect } from "react";
import { Tag, Star, Megaphone, Headphones, ShieldAlert, Settings, Download, Activity, Check, Trash2, Send } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCMS } from "@/context/CMSContext";
import MarketingPixelCard from "./MarketingPixelCard";
import AiMessagingCard from "./AiMessagingCard";

export default function GrowthSupportSettingsManager({ initialSection = "coupons", onToast }) {
  const { refreshCMS } = useCMS();
  const [section, setSection] = useState(initialSection); // coupons | reviews | marketing | support | roles | settings
  const [couponsData, setCouponsData] = useState({ coupons: [], campaigns: [] });
  const [reviews, setReviews] = useState([]);
  const [marketing, setMarketing] = useState({ subscribers: [], abandonedCarts: [], campaigns: [] });
  const [tickets, setTickets] = useState([]);
  const [rbac, setRbac] = useState({ roles: [], permissions: [], staffUsers: [], activityLogs: [], loginAttempts: [], errorLogs: [] });
  const [health, setHealth] = useState(null);
  const [settings, setSettings] = useState({});

  const [couponForm, setCouponForm] = useState({ code: "", discountType: "PERCENTAGE", discountVal: 10, minSpend: 500, maxDiscount: "", usageLimit: "", expiresAt: "", description: "" });
  const [campForm, setCampForm] = useState({ channel: "EMAIL", subject: "", message: "", targetSegment: "ALL" });
  const [replyText, setReplyText] = useState({});
  const [staffForm, setStaffForm] = useState({ name: "", email: "", phone: "", password: "", roleId: "" });

  useEffect(() => {
    setSection(initialSection);
  }, [initialSection]);

  const load = async () => {
    if (section === "coupons") {
      const r = await fetch("/api/coupons");
      if (r.ok) setCouponsData(await r.json());
    } else if (section === "reviews") {
      const r = await fetch("/api/reviews?scope=admin");
      if (r.ok) setReviews((await r.json()).reviews || []);
    } else if (section === "marketing") {
      const r = await fetch("/api/marketing");
      if (r.ok) setMarketing(await r.json());
    } else if (section === "support") {
      const r = await fetch("/api/support");
      if (r.ok) setTickets((await r.json()).tickets || []);
    } else if (section === "roles") {
      const r = await fetch("/api/roles");
      if (r.ok) setRbac(await r.json());
    } else if (section === "settings") {
      const [cmsRes, hlRes] = await Promise.all([fetch("/api/cms"), fetch("/api/backup?health=true")]);
      if (cmsRes.ok) setSettings((await cmsRes.json()).siteSettings || {});
      if (hlRes.ok) setHealth(await hlRes.json());
    }
  };

  useEffect(() => {
    load();
  }, [section]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "coupons", label: "Coupons & Campaigns", icon: Tag },
          { id: "reviews", label: "Reviews Moderation", icon: Star },
          { id: "marketing", label: "Marketing & Subscribers", icon: Megaphone },
          { id: "support", label: "Support Tickets Inbox", icon: Headphones },
          { id: "roles", label: "RBAC, Staff & Security Logs", icon: ShieldAlert },
          { id: "settings", label: "Store Settings, Tax & Backup", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setSection(t.id)}
              className={`px-3.5 py-2 rounded-full text-xs font-semibold flex items-center gap-1.5 ${
                section === t.id ? "bg-brand-primary text-white" : "bg-white dark:bg-[#16181D] border"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* COUPONS */}
      {section === "coupons" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await fetch("/api/coupons", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(couponForm) });
              if (r.ok) {
                onToast?.("Coupon created", "success");
                setCouponForm({ code: "", discountType: "PERCENTAGE", discountVal: 10, minSpend: 500, maxDiscount: "", usageLimit: "", expiresAt: "", description: "" });
                load();
              }
            }}
            className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit"
          >
            <h3 className="font-editorial text-base font-bold">Create Discount Coupon</h3>
            <input required placeholder="Code (e.g. EID20)" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5 font-mono uppercase" />
            <div className="grid grid-cols-2 gap-2">
              <select value={couponForm.discountType} onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount (৳)</option>
                <option value="FREE_SHIPPING">Free Shipping</option>
              </select>
              <input type="number" required placeholder="Value" value={couponForm.discountVal} onChange={(e) => setCouponForm({ ...couponForm, discountVal: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" placeholder="Min Spend" value={couponForm.minSpend} onChange={(e) => setCouponForm({ ...couponForm, minSpend: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input type="number" placeholder="Max Cap" value={couponForm.maxDiscount} onChange={(e) => setCouponForm({ ...couponForm, maxDiscount: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input type="number" placeholder="Usage Limit" value={couponForm.usageLimit} onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })} className="px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            </div>
            <input type="date" value={couponForm.expiresAt} onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <input placeholder="Description" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Create Coupon</button>
          </form>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {couponsData.coupons.map((c) => (
              <div key={c.code} className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="font-mono font-bold text-sm text-brand-accent">{c.code}</span>
                  <button onClick={async () => { await fetch(`/api/coupons?code=${c.code}`, { method: "DELETE" }); load(); }} className="text-rose-500"><Trash2 className="w-4 h-4" /></button>
                </div>
                <div className="font-bold text-lg">{c.discountType === "FREE_SHIPPING" ? "Free Shipping" : c.discountType === "PERCENTAGE" ? `${c.discountVal}% OFF` : `৳${c.discountVal} OFF`}</div>
                <p className="text-[#6E6D68]">{c.description}</p>
                <div className="text-[10px] text-[#6E6D68] pt-2 border-t">Min: {formatPrice(c.minSpend)} • Used: {c.usedCount}{c.usageLimit ? `/${c.usageLimit}` : ""}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVIEWS */}
      {section === "reviews" && (
        <div className="space-y-3">
          {reviews.map((rv) => (
            <div key={rv.id} className="p-5 rounded-2xl bg-white dark:bg-[#16181D] border flex flex-col sm:flex-row justify-between gap-4 text-xs">
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <span>{rv.authorName}</span>
                  <span className="text-brand-accent">{"★".repeat(rv.rating)}</span>
                  {rv.isVerifiedPurchase && <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px]">Verified Buyer</span>}
                  {rv.isReported && <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px]">Reported</span>}
                </div>
                <div className="text-[11px] text-[#6E6D68]">Product: {rv.product?.name}</div>
                <p>{rv.comment}</p>
                {rv.adminReply && <p className="text-emerald-700"><strong>Reply:</strong> {rv.adminReply}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0 h-fit">
                <span className="px-2.5 py-1 rounded-full border text-[10px] font-bold">{rv.status}</span>
                <button onClick={async () => { await fetch("/api/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: rv.id, status: "APPROVED" }) }); load(); }} className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-semibold">Approve</button>
                <button onClick={async () => { await fetch("/api/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: rv.id, status: "REJECTED" }) }); load(); }} className="px-3 py-1 rounded-lg bg-amber-600 text-white font-semibold">Reject</button>
                <button onClick={async () => { const reply = prompt("Official reply:"); if (reply) { await fetch("/api/reviews", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: rv.id, adminReply: reply }) }); load(); } }} className="px-3 py-1 rounded-lg border font-semibold">Reply</button>
                <button onClick={async () => { await fetch(`/api/reviews?id=${rv.id}`, { method: "DELETE" }); load(); }} className="p-1.5 text-rose-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MARKETING */}
      {section === "marketing" && (
        <div className="space-y-6">
          <MarketingPixelCard onToast={onToast} />
          <AiMessagingCard onToast={onToast} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await fetch("/api/marketing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "send_campaign", ...campForm }) });
              if (r.ok) {
                onToast?.("Campaign dispatched & logged", "success");
                setCampForm({ channel: "EMAIL", subject: "", message: "", targetSegment: "ALL" });
                load();
              }
            }}
            className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 text-xs h-fit"
          >
            <h3 className="font-editorial text-base font-bold">Launch Email / SMS / Push Campaign</h3>
            <select value={campForm.channel} onChange={(e) => setCampForm({ ...campForm, channel: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
              <option value="EMAIL">Email Marketing Broadcast</option>
              <option value="SMS">Bangladesh SMS Gateway Blast</option>
              <option value="PUSH">Web Push Notification</option>
            </select>
            <input required placeholder="Campaign Subject / Headline" value={campForm.subject} onChange={(e) => setCampForm({ ...campForm, subject: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <textarea required rows={3} placeholder="Message Content..." value={campForm.message} onChange={(e) => setCampForm({ ...campForm, message: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold"><Send className="w-3.5 h-3.5 inline mr-1" /> Dispatch Campaign</button>
          </form>

          <div className="lg:col-span-7 space-y-4 text-xs">
            <div className="bg-white dark:bg-[#16181D] p-5 rounded-3xl border space-y-2">
              <strong className="text-sm block">Newsletter Subscribers ({marketing.subscribers.length})</strong>
              <div className="flex flex-wrap gap-2">
                {marketing.subscribers.map((s) => <span key={s.id} className="px-3 py-1 rounded-full bg-[#FAF9F6] dark:bg-white/5 border">{s.email}</span>)}
              </div>
            </div>
            <div className="bg-white dark:bg-[#16181D] p-5 rounded-3xl border space-y-2">
              <strong className="text-sm block">Abandoned Carts ({marketing.abandonedCarts.length})</strong>
              {marketing.abandonedCarts.map((c) => (
                <div key={c.id} className="flex justify-between p-2.5 rounded-xl bg-[#FAF9F6] dark:bg-white/5">
                  <span>{c.email || c.phone || c.sessionId}</span>
                  <span className="font-bold">{formatPrice(c.subtotal)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      )}

      {/* SUPPORT TICKETS */}
      {section === "support" && (
        <div className="space-y-4">
          {tickets.map((tk) => (
            <div key={tk.id} className="bg-white dark:bg-[#16181D] p-5 rounded-3xl border space-y-3 text-xs">
              <div className="flex flex-wrap justify-between items-center gap-2 pb-2 border-b">
                <div>
                  <strong className="font-mono">{tk.ticketNumber}</strong> — <span className="font-bold">{tk.subject}</span>
                  <div className="text-[11px] text-[#6E6D68]">{tk.customerName} ({tk.customerPhone}) • Category: {tk.category} • Priority: {tk.priority}</div>
                </div>
                <select
                  value={tk.status}
                  onChange={async (e) => {
                    await fetch("/api/support", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ticketId: tk.id, status: e.target.value }) });
                    load();
                  }}
                  className="px-3 py-1 rounded-xl border font-semibold"
                >
                  <option value="OPEN">OPEN</option>
                  <option value="IN_PROGRESS">IN PROGRESS</option>
                  <option value="RESOLVED">RESOLVED</option>
                  <option value="CLOSED">CLOSED</option>
                </select>
              </div>
              <div className="space-y-1.5">
                {tk.messages?.map((m) => (
                  <div key={m.id} className={`p-2.5 rounded-xl ${m.senderType === "STAFF" ? "bg-brand-primary/10 ml-6" : "bg-[#FAF9F6] dark:bg-white/5 mr-6"}`}>
                    <strong>{m.senderName}:</strong> {m.message}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={replyText[tk.id] || ""}
                  onChange={(e) => setReplyText({ ...replyText, [tk.id]: e.target.value })}
                  placeholder="Write official support reply..."
                  className="flex-1 px-3.5 py-2 rounded-full border bg-[#FAF9F6] dark:bg-white/5"
                />
                <button
                  onClick={async () => {
                    if (!replyText[tk.id]?.trim()) return;
                    await fetch("/api/support", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reply", ticketId: tk.id, message: replyText[tk.id] }) });
                    setReplyText({ ...replyText, [tk.id]: "" });
                    load();
                  }}
                  className="px-4 py-2 rounded-full bg-brand-primary text-white font-semibold"
                >
                  Send Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RBAC, STAFF & AUDIT LOGS */}
      {section === "roles" && (
        <div className="space-y-6 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const r = await fetch("/api/roles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "create_staff", ...staffForm }) });
                const d = await r.json();
                if (r.ok) {
                  onToast?.("Staff account created", "success");
                  setStaffForm({ name: "", email: "", phone: "", password: "", roleId: "" });
                  load();
                } else onToast?.(d.error || "Failed", "error");
              }}
              className="lg:col-span-5 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3 h-fit"
            >
              <h3 className="font-editorial text-base font-bold">Add Employee / Staff Account</h3>
              <input required placeholder="Full Name" value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input type="email" required placeholder="Work Email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <input required type="password" placeholder="Password (min 6)" value={staffForm.password} onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" />
              <select required value={staffForm.roleId} onChange={(e) => setStaffForm({ ...staffForm, roleId: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                <option value="">Assign Role...</option>
                {rbac.roles.map((rl) => <option key={rl.id} value={rl.id}>{rl.name}</option>)}
              </select>
              <button type="submit" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold">Create Staff Login</button>
            </form>

            <div className="lg:col-span-7 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-3">
              <h3 className="font-editorial text-base font-bold">Authorized Staff & 9 Default RBAC Roles</h3>
              <div className="space-y-2">
                {rbac.staffUsers.map((st) => (
                  <div key={st.id} className="p-3 rounded-xl bg-[#FAF9F6] dark:bg-white/5 flex justify-between items-center">
                    <div>
                      <strong>{st.name}</strong> ({st.email})
                      <div className="text-[10px] text-[#6E6D68]">Role: {st.role?.name} • 2FA: {st.twoFactorEnabled ? "ON" : "OFF"}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await fetch("/api/roles", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update_staff", staffId: st.id, isBlocked: !st.isBlocked }) });
                        load();
                      }}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold ${st.isBlocked ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}
                    >
                      {st.isBlocked ? "Blocked" : "Active"}
                    </button>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t">
                {rbac.roles.map((r) => (
                  <div key={r.id} className="p-2.5 rounded-xl border bg-[#FAF9F6] dark:bg-white/5">
                    <div className="font-bold">{r.name}</div>
                    <div className="text-[10px] text-[#6E6D68]">{r.permissions?.length || 0} permissions</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-2">
            <h3 className="font-editorial text-base font-bold">Admin Activity & Audit Logs</h3>
            <div className="max-h-56 overflow-y-auto space-y-1.5">
              {rbac.activityLogs.map((log) => (
                <div key={log.id} className="flex justify-between p-2 rounded-lg bg-[#FAF9F6] dark:bg-white/5 text-[11px]">
                  <span><strong>{log.user?.name || "System"}</strong>: {log.action} ({log.entityType} {log.entityId || ""})</span>
                  <span className="text-[#6E6D68]">{new Date(log.createdAt).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS & BACKUP */}
      {section === "settings" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const { marketingTagsJson, ...restSettings } = settings;
                const r = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "settings", data: restSettings }) });
                if (r.ok) {
                  refreshCMS?.();
                  onToast?.("System settings persisted to MySQL", "success");
                }
              }}
              className="lg:col-span-8 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-4"
            >
              <h3 className="font-editorial text-base font-bold">Store Configuration, Contact, Tax & Order Prefix</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div><label className="font-semibold block mb-1">WhatsApp Order & Chat Number</label><input value={settings.whatsappNumber || ""} onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })} placeholder="017XXXXXXXX" className="w-full px-3 py-2 rounded-xl border border-emerald-400 bg-[#FAF9F6] dark:bg-white/5 font-semibold" /></div>
                <div><label className="font-semibold block mb-1">Hotline Number</label><input value={settings.hotline || ""} onChange={(e) => setSettings({ ...settings, hotline: e.target.value })} placeholder="09612-000777" className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">Support Email</label><input value={settings.email || ""} onChange={(e) => setSettings({ ...settings, email: e.target.value })} placeholder="support@bikribazar.com" className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">Currency</label><input value={settings.defaultCurrency || "BDT"} onChange={(e) => setSettings({ ...settings, defaultCurrency: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">USD Exchange Rate</label><input type="number" value={settings.usdRate || 120} onChange={(e) => setSettings({ ...settings, usdRate: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">Timezone</label><input value={settings.timezone || "Asia/Dhaka"} onChange={(e) => setSettings({ ...settings, timezone: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">VAT / Tax (%)</label><input type="number" step="0.1" value={settings.taxPercent ?? 0} onChange={(e) => setSettings({ ...settings, taxPercent: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">Order ID Prefix</label><input value={settings.orderIdPrefix || "BB-"} onChange={(e) => setSettings({ ...settings, orderIdPrefix: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
                <div><label className="font-semibold block mb-1">Free Delivery (৳)</label><input type="number" value={settings.freeDeliveryThreshold || 1500} onChange={(e) => setSettings({ ...settings, freeDeliveryThreshold: e.target.value })} className="w-full px-3 py-2 rounded-xl border bg-[#FAF9F6] dark:bg-white/5" /></div>
              </div>
              <label className="flex items-center gap-2 font-semibold cursor-pointer">
                <input type="checkbox" checked={Boolean(settings.maintenanceMode)} onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })} />
                <span>Enable Storefront Maintenance Mode</span>
              </label>
              <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white font-semibold inline-flex items-center gap-1.5">
                <Check className="w-4 h-4 text-brand-accentBright" /> Save System Settings
              </button>
            </form>

            <div className="lg:col-span-4 bg-white dark:bg-[#16181D] p-6 rounded-3xl border space-y-4 h-fit">
              <h3 className="font-editorial text-base font-bold flex items-center gap-2"><Activity className="w-4 h-4 text-emerald-600" /> System Health & Backup</h3>
              {health && (
                <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-1">
                  <div className="font-bold text-emerald-700 dark:text-emerald-400">{health.database} ({health.status})</div>
                  <div>Products: {health.counts?.products} • Orders: {health.counts?.orders} • Users: {health.counts?.users}</div>
                </div>
              )}
              <a href="/api/backup" className="w-full py-2.5 rounded-full bg-brand-primary text-white font-semibold flex items-center justify-center gap-2">
                <Download className="w-4 h-4 text-brand-accentBright" /> Export Full JSON Backup
              </a>
            </div>
          </div>

          <MarketingPixelCard onToast={onToast} />
        </div>
      )}
    </div>
  );
}
