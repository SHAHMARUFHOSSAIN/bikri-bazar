"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  Package,
  ShoppingBag,
  Users,
  AlertTriangle,
  CreditCard,
  Truck,
  BarChart3,
  Tag,
  Star,
  LayoutDashboard,
  Megaphone,
  Headphones,
  ShieldAlert,
  Settings,
  Bell,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  ArrowLeft,
  Globe,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Activity,
  MessageSquare,
} from "lucide-react";
import { useLanguage } from "../../context/LanguageContext";
import { useCMS } from "../../context/CMSContext";
import AdminAuthGate from "../../components/admin/AdminAuthGate";
import OverviewDashboard from "../../components/admin/OverviewDashboard";
import LiveAnalyticsManager from "../../components/admin/LiveAnalyticsManager";
import InboxCrmManager from "../../components/admin/InboxCrmManager";
import ProductsEnterpriseManager from "../../components/admin/ProductsEnterpriseManager";
import OrdersEnterpriseManager from "../../components/admin/OrdersEnterpriseManager";
import InventoryEnterpriseManager from "../../components/admin/InventoryEnterpriseManager";
import CustomersEnterpriseManager from "../../components/admin/CustomersEnterpriseManager";
import FinanceShippingManager from "../../components/admin/FinanceShippingManager";
import GrowthSupportSettingsManager from "../../components/admin/GrowthSupportSettingsManager";
import CMSManager from "../../components/admin/CMSManager";

const NAV_ITEMS = [
  { id: "overview", label: "Dashboard & KPIs", perm: "dashboard.view", icon: TrendingUp },
  { id: "analytics", label: "Live Analytics & Ads", perm: "dashboard.view", icon: Activity },
  { id: "inbox", label: "Inbox & Chat CRM", perm: "customers.manage", icon: MessageSquare },
  { id: "products", label: "Products, Categories & Brands", perm: "products.manage", icon: Package },
  { id: "orders", label: "Orders & Invoices", perm: "orders.manage", icon: ShoppingBag },
  { id: "inventory", label: "Inventory & Warehouses", perm: "inventory.manage", icon: AlertTriangle },
  { id: "customers", label: "Customers CRM", perm: "customers.manage", icon: Users },
  { id: "payments", label: "Payments & Refunds", perm: "payments.manage", icon: CreditCard },
  { id: "shipping", label: "Shipping & Couriers", perm: "shipping.manage", icon: Truck },
  { id: "coupons", label: "Coupons & Campaigns", perm: "coupons.manage", icon: Tag },
  { id: "reviews", label: "Reviews Moderation", perm: "reviews.manage", icon: Star },
  { id: "cms", label: "Website CMS & Pages", perm: "cms.manage", icon: LayoutDashboard },
  { id: "marketing", label: "Marketing & Pixels", perm: "marketing.manage", icon: Megaphone },
  { id: "reports", label: "Reports & P&L", perm: "reports.view", icon: BarChart3 },
  { id: "support", label: "Customer Support", perm: "support.manage", icon: Headphones },
  { id: "roles", label: "Staff, RBAC & Logs", perm: "roles.manage", icon: ShieldAlert },
  { id: "settings", label: "System Settings & Backup", perm: "settings.manage", icon: Settings },
];

export default function AdminDashboard() {
  const { lang, toggleLang } = useLanguage();
  const { siteSettings } = useCMS();

  const [authChecking, setAuthChecking] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [dbOfflineHint, setDbOfflineHint] = useState(false);

  const [activeTab, setActiveTab] = useState("overview");
  const [inboxThreadId, setInboxThreadId] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [globalSearch, setGlobalSearch] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) {
          setDbOfflineHint(true);
          return;
        }
        const data = await res.json();
        if (data.user && data.user.userType !== "CUSTOMER") {
          setAdminUser(data.user);
        }
      } catch {
        setDbOfflineHint(true);
      } finally {
        setAuthChecking(false);
      }
    };
    checkSession();
  }, []);

  useEffect(() => {
    if (!adminUser) return;
    fetch("/api/admin/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.notifications) setNotifications(d.notifications);
      })
      .catch(() => {});
  }, [adminUser, activeTab]);

  const canAccess = (perm) => {
    if (!adminUser) return false;
    if (adminUser.roleName === "Super Admin") return true;
    return adminUser.permissions?.includes(perm) || adminUser.permissions?.includes("*");
  };

  const visibleNav = NAV_ITEMS.filter((item) => canAccess(item.perm));

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAdminUser(null);
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-xs font-semibold text-[#6E6D68]">
        Verifying Enterprise Admin Session...
      </div>
    );
  }

  if (!adminUser) {
    return <AdminAuthGate onAuthenticated={(u) => setAdminUser(u)} dbOfflineHint={dbOfflineHint} />;
  }

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0C0D10] text-[#0C0D10] dark:text-[#FAF9F6] flex transition-colors">
        {/* Desktop Collapsible Sidebar */}
        <aside
          className={`hidden lg:flex flex-col justify-between bg-brand-primary text-white border-r border-white/10 transition-all duration-300 shrink-0 ${
            sidebarCollapsed ? "w-20 p-3" : "w-64 p-5"
          }`}
        >
          <div className="space-y-6">
            <div className="flex items-center justify-between gap-2">
              {!sidebarCollapsed && (
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-brand-accentBright text-brand-primary flex items-center justify-center shrink-0 font-bold">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <div className="font-editorial font-bold text-sm truncate">
                      {siteSettings?.siteName || "BIKRI BAZAR"}
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.18em] text-brand-accentBright block">
                      Enterprise Admin
                    </span>
                  </div>
                </div>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 rounded-xl hover:bg-white/10 text-stone-300"
                title="Toggle Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            </div>

            <nav className="space-y-1 max-h-[calc(100vh-180px)] overflow-y-auto no-scrollbar">
              {visibleNav.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    title={item.label}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      active
                        ? "bg-brand-accentBright text-brand-primary shadow-sm"
                        : "text-stone-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-white/10 space-y-2">
            <Link
              href="/"
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-300 hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Live Storefront</span>}
            </Link>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>Sign Out</span>}
            </button>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
            <div className="relative z-10 w-72 bg-brand-primary text-white p-5 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-editorial font-bold">Bikri Bazar Admin</span>
                  <button onClick={() => setMobileNavOpen(false)}><X className="w-5 h-5" /></button>
                </div>
                <nav className="space-y-1">
                  {visibleNav.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold ${
                          activeTab === item.id ? "bg-brand-accentBright text-brand-primary" : "text-stone-300"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <button onClick={handleLogout} className="mt-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-bold">
                Sign Out
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Modern Top Header */}
          <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#16181D]/90 backdrop-blur-md border-b border-[#E6E2D8] dark:border-white/10 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-3">
              <button onClick={() => setMobileNavOpen(true)} className="lg:hidden p-2 rounded-xl border">
                <Menu className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5 text-xs text-[#6E6D68]">
                <span className="font-semibold text-brand-accent">Admin</span>
                <ChevronRight className="w-3.5 h-3.5" />
                <span className="font-bold text-[#0C0D10] dark:text-white">{activeNavMeta.label}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Global Quick Jump Search */}
              <div className="relative hidden md:block">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E6D68]" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && globalSearch.trim()) {
                      const val = globalSearch.toLowerCase();
                      if (val.startsWith("bb-")) setActiveTab("orders");
                      else if (val.includes("cust")) setActiveTab("customers");
                      else setActiveTab("products");
                    }
                  }}
                  placeholder="Jump to orders, products..."
                  className="pl-8 pr-3 py-1.5 rounded-full bg-[#FAF9F6] dark:bg-white/5 border border-[#E6E2D8] dark:border-white/10 text-xs w-48 focus:outline-none focus:border-brand-primary"
                />
              </div>

              {/* Notification Center */}
              <div className="relative">
                <button
                  onClick={() => setNotifOpen(!notifOpen)}
                  className="p-2 rounded-full border border-[#E6E2D8] dark:border-white/15 relative hover:border-brand-primary"
                  title="Notifications"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.length > 0 && (
                    <span className="w-2 h-2 rounded-full bg-rose-500 absolute top-1.5 right-1.5" />
                  )}
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#16181D] rounded-2xl border border-[#E6E2D8] dark:border-white/10 shadow-xl p-3 space-y-2 text-xs z-50">
                    <div className="font-bold pb-1 border-b">Notification Center</div>
                    {notifications.length === 0 ? (
                      <p className="text-[#6E6D68] py-2">All caught up! No pending alerts.</p>
                    ) : (
                      notifications.map((n, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setActiveTab(n.linkTab);
                            setNotifOpen(false);
                          }}
                          className="w-full text-left p-2 rounded-xl bg-[#FAF9F6] dark:bg-white/5 hover:bg-brand-primary hover:text-white transition-colors font-medium"
                        >
                          {n.title}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Dark / Light Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 rounded-full border border-[#E6E2D8] dark:border-white/15 hover:border-brand-primary"
                title="Toggle Dark / Light Mode"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Language Switch */}
              <button
                onClick={toggleLang}
                className="px-3 py-1.5 rounded-full border border-[#E6E2D8] dark:border-white/15 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <Globe className="w-3.5 h-3.5 text-brand-accent" />
                <span>{lang === "bn" ? "EN" : "বাং"}</span>
              </button>

              {/* Signed In Role Pill */}
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[#E6E2D8] dark:border-white/10 text-xs">
                <div className="text-right leading-tight">
                  <div className="font-bold">{adminUser.name}</div>
                  <div className="text-[10px] text-brand-accent font-semibold">{adminUser.roleName}</div>
                </div>
              </div>
            </div>
          </header>

          {/* Active Tab Module Content */}
          <main className="flex-1 p-4 sm:p-8 max-w-[1440px] w-full mx-auto">
            {activeTab === "overview" && <OverviewDashboard onNavigateTab={setActiveTab} />}
            {activeTab === "analytics" && <LiveAnalyticsManager onNavigateTab={setActiveTab} />}
            {activeTab === "inbox" && (
              <InboxCrmManager
                onToast={showToast}
                onNavigateTab={setActiveTab}
                initialThreadId={inboxThreadId}
              />
            )}
            {activeTab === "products" && <ProductsEnterpriseManager onToast={showToast} />}
            {activeTab === "orders" && <OrdersEnterpriseManager onToast={showToast} />}
            {activeTab === "inventory" && <InventoryEnterpriseManager onToast={showToast} />}
            {activeTab === "customers" && (
              <CustomersEnterpriseManager
                onToast={showToast}
                onOpenChatThread={(tid) => {
                  setInboxThreadId(tid);
                  setActiveTab("inbox");
                }}
              />
            )}
            {["payments", "shipping", "reports"].includes(activeTab) && (
              <FinanceShippingManager initialSection={activeTab} onToast={showToast} />
            )}
            {activeTab === "cms" && <CMSManager />}
            {["coupons", "reviews", "marketing", "support", "roles", "settings"].includes(activeTab) && (
              <GrowthSupportSettingsManager initialSection={activeTab} onToast={showToast} />
            )}
          </main>
        </div>

        {/* Global Toast Feedback */}
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl bg-brand-primary text-white text-xs font-semibold shadow-xl flex items-center gap-2 border border-brand-accent/40">
            {toast.type === "error" ? (
              <AlertCircle className="w-4 h-4 text-rose-400" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-brand-accentBright" />
            )}
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}
