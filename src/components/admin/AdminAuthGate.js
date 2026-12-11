"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, ShieldCheck, ArrowRight, KeyRound, Eye, EyeOff, AlertCircle } from "lucide-react";

export default function AdminAuthGate({ onAuthenticated, dbOfflineHint = false }) {
  const [identifier, setIdentifier] = useState("admin@bikribazar.com");
  const [password, setPassword] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [requiresTwoFactor, setRequiresTwoFactor] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier,
          password,
          ...(requiresTwoFactor ? { totpCode } : {}),
        }),
      });
      const data = await res.json();

      if (data.requiresTwoFactor && !data.user) {
        setRequiresTwoFactor(true);
        if (res.status === 401 && data.error) setError(data.error);
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }

      if (data.user?.userType === "CUSTOMER") {
        setError("Access denied: Customer accounts cannot enter Admin Portal.");
        await fetch("/api/auth/logout", { method: "POST" });
        setLoading(false);
        return;
      }

      onAuthenticated(data.user);
    } catch {
      setError("Cannot reach server API. Ensure Next.js & MySQL database are running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#0C0D10] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E6E2D8] shadow-luxury p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-primary text-brand-accentBright flex items-center justify-center mx-auto shadow-sm">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-accent block">
            SINGLE-VENDOR ENTERPRISE ADMIN
          </span>
          <h1 className="font-editorial text-2xl font-bold text-[#0C0D10]">
            Bikri Bazar Management Portal
          </h1>
          <p className="text-xs text-[#6E6D68]">
            Sign in with your authorized Owner or Staff credentials
          </p>
        </div>

        {dbOfflineHint && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 space-y-1">
            <strong className="block">MySQL Setup Required:</strong>
            <span>
              Run <code className="font-mono bg-amber-100 px-1 rounded">npm install</code>,{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">npx prisma db push</code>, and{" "}
              <code className="font-mono bg-amber-100 px-1 rounded">npx prisma db seed</code> after configuring{" "}
              <code className="font-mono">.env</code>.
            </span>
          </div>
        )}

        {error && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#0C0D10] mb-1.5">Email or Phone *</label>
            <input
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="admin@bikribazar.com"
              className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] focus:outline-none focus:border-brand-primary font-medium"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#0C0D10] mb-1.5">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-11 py-3 rounded-xl bg-[#FAF9F6] border border-[#E6E2D8] focus:outline-none focus:border-brand-primary font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6D68] hover:text-[#0C0D10]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {requiresTwoFactor && (
            <div>
              <label className="block font-semibold text-[#0C0D10] mb-1.5 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-brand-accent" />
                <span>Authenticator 2FA Code (6 digits)</span>
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl bg-[#FAF9F6] border border-brand-primary text-center font-mono text-base tracking-[0.35em]"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-full bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-60"
          >
            <Lock className="w-4 h-4 text-brand-accentBright" />
            <span>{loading ? "Signing In..." : requiresTwoFactor ? "Verify & Sign In" : "Sign In to Admin"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-[#E6E2D8] text-[11px] text-[#6E6D68] space-y-1">
          <div className="flex justify-between">
            <span>Default Seeded Super Admin:</span>
            <span className="font-mono font-bold text-[#0C0D10]">admin@bikribazar.com</span>
          </div>
          <div className="flex justify-between">
            <span>Initial Password:</span>
            <span className="font-mono font-bold text-[#0C0D10]">Admin@12345</span>
          </div>
        </div>

        <div className="text-center pt-1">
          <Link href="/" className="text-xs font-semibold text-[#6E6D68] hover:text-brand-primary underline">
            ← Return to Live Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
