"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Command,
  ExternalLink,
  Eye,
  FolderTree,
  HardDrive,
  KeyRound,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Moon,
  Package,
  Palette,
  RefreshCw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Star,
  Sun,
  Type,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/primitives";
import { Input, Label } from "@/components/ui/input";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/custom-orders", label: "Custom Orders", icon: Palette },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/content", label: "Website Text (CMS)", icon: Type },
  { href: "/admin/storage", label: "Storage & Optimize", icon: HardDrive },
  { href: "/admin/customers", label: "Customers & Admins", icon: Users },
  { href: "/admin/visitors", label: "Live Visitors", icon: Eye },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

function LuxuryAuthBackdrop({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#1D1510] px-4 py-10">
      <Image
        src="/logo.jpg"
        alt=""
        aria-hidden="true"
        fill
        priority
        className="object-cover scale-125 opacity-28 blur-2xl"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 35%, rgba(232,196,160,0.22), rgba(29,21,16,0.92) 72%)",
        }}
      />
      <div className="relative z-10 w-full max-w-md">{children}</div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    user,
    profile,
    loading,
    signingIn,
    syncingProfile,
    profileError,
    isAdmin,
    isSuperAdmin,
    deviceId,
    deviceTrusted,
    markDeviceTrusted,
    refreshProfile,
    getIdToken,
    signIn,
    signOut,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

  // Admin New-Device Email OTP state
  const [otpSent, setOtpSent] = useState(false);
  const [otpMaskedEmail, setOtpMaskedEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleSendOtp = async () => {
    setSendingOtp(true);
    try {
      const token = await getIdToken();
      const deviceLabel =
        typeof navigator !== "undefined"
          ? `${navigator.platform} · ${navigator.userAgent.slice(0, 48)}`
          : "Web Browser";

      const res = await fetch("/api/auth/admin-otp/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ deviceId, deviceLabel }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Could not send verification code");

      if (data.trusted) {
        markDeviceTrusted();
        toast.success("Device verified.");
        return;
      }

      setOtpSent(true);
      setOtpMaskedEmail(data.emailMasked || user?.email || "");
      toast.success(
        `6-digit verification code sent to ${data.emailMasked || "your email"}`
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyingOtp(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/auth/admin-otp/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ deviceId, code: otpCode.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");

      markDeviceTrusted();
      toast.success("New device verified & trusted!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid code");
    } finally {
      setVerifyingOtp(false);
    }
  };

  if (loading || (user && syncingProfile && !profile)) {
    return (
      <LuxuryAuthBackdrop>
        <div className="rounded-3xl border border-[#E8C4A0]/30 bg-[#FAF6F0]/95 dark:bg-[#1D1713]/92 p-10 text-center shadow-2xl space-y-4">
          <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#C08457]/50 shadow-md">
            <Image src="/logo.jpg" alt="Beautiful Crochets" fill className="object-cover" />
          </div>
          <p className="font-display text-xl font-medium text-[var(--text)]">
            Verifying Atelier Access...
          </p>
          <div className="mx-auto h-2 w-40 rounded-full skeleton-warm" />
        </div>
      </LuxuryAuthBackdrop>
    );
  }

  if (!user) {
    return (
      <LuxuryAuthBackdrop>
        <div className="rounded-3xl border border-[#E8C4A0]/35 bg-[#FAF6F0]/95 dark:bg-[#1D1713]/92 p-8 sm:p-10 text-center shadow-2xl backdrop-blur-xl space-y-5">
          <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#C08457]/60 bg-[#FAF6F0] shadow-lg">
            <Image src="/logo.jpg" alt="Beautiful Crochets" fill className="object-cover" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C08457]">
              Beautiful Crochets
            </p>
            <h1 className="mt-1 font-display text-3xl font-medium text-[#2A211B] dark:text-[#FAF6F0]">
              Atelier Admin Sign-In
            </h1>
          </div>
          <p className="text-sm text-[#7A6A5C] dark:text-[#B6A79A]">
            Sign in with your authorized Google Super Admin / Admin account to
            manage Beautiful Crochets.
          </p>
          <Button
            variant="primary"
            size="lg"
            onClick={signIn}
            disabled={signingIn}
            className="w-full"
          >
            {signingIn ? "Signing in with Google..." : "Sign In with Google"}
          </Button>
          <Link
            href="/"
            className="block text-xs text-[#7A6A5C] hover:text-[#C08457] dark:text-[#B6A79A]"
          >
            ← Back to Storefront
          </Link>
        </div>
      </LuxuryAuthBackdrop>
    );
  }

  // If signed in to Firebase Auth but server profile sync failed (e.g. Admin SDK key format on Vercel)
  if (!profile && profileError) {
    return (
      <LuxuryAuthBackdrop>
        <div className="rounded-3xl border border-amber-300/60 bg-[#FAF6F0]/95 dark:bg-[#1D1713]/92 p-8 text-center shadow-2xl space-y-5">
          <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#C08457]/50">
            <Image src="/logo.jpg" alt="Logo" fill className="object-cover" />
          </div>
          <h1 className="font-display text-2xl font-medium text-[#2A211B] dark:text-[#FAF6F0]">
            Account Sync Needs Attention
          </h1>
          <p className="text-xs text-[#7A6A5C] dark:text-[#B6A79A]">
            You signed in as <strong>{user.email}</strong>, but the server could
            not verify your profile:
          </p>
          <div className="rounded-2xl border border-rose-300 bg-rose-50/90 p-3 text-left text-xs text-rose-900 break-words">
            {profileError}
          </div>
          <div className="flex flex-col gap-2">
            <Button variant="primary" onClick={refreshProfile}>
              <RefreshCw className="h-4 w-4" />
              Retry Verification
            </Button>
            <Button variant="ghost" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </LuxuryAuthBackdrop>
    );
  }

  if (!isAdmin) {
    return (
      <LuxuryAuthBackdrop>
        <div className="rounded-3xl border border-[#E8C4A0]/35 bg-[#FAF6F0]/95 dark:bg-[#1D1713]/92 p-8 sm:p-10 text-center shadow-2xl space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-[#B23A3A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-medium text-[#2A211B] dark:text-[#FAF6F0]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#7A6A5C] dark:text-[#B6A79A]">
            Signed in as <strong>{user.email}</strong>. This account has role{" "}
            <code className="rounded bg-[#E8C4A0]/35 px-1.5 py-0.5 text-xs">
              {profile?.role || "customer"}
            </code>
            . Make sure this email matches <code>SUPER_ADMIN_1_EMAIL</code> or{" "}
            <code>SUPER_ADMIN_2_EMAIL</code> in Vercel.
          </p>
          <div className="flex flex-col gap-2">
            <Button variant="outline" onClick={refreshProfile}>
              <RefreshCw className="h-4 w-4" />
              Re-Check Role
            </Button>
            <Button asChild variant="primary">
              <Link href="/">Return to Boutique</Link>
            </Button>
            <Button variant="ghost" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </LuxuryAuthBackdrop>
    );
  }

  if (!deviceTrusted) {
    return (
      <LuxuryAuthBackdrop>
        <div className="rounded-3xl border border-[#E8C4A0]/35 bg-[#FAF6F0]/95 dark:bg-[#1D1713]/92 p-8 sm:p-10 shadow-2xl backdrop-blur-xl space-y-6">
          <div className="text-center space-y-3">
            <div className="relative mx-auto h-20 w-20 overflow-hidden rounded-full border-2 border-[#C08457]/55 shadow-md">
              <Image src="/logo.jpg" alt="Logo" fill className="object-cover" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-900">
              <ShieldCheck className="h-3.5 w-3.5" />
              New Device Security Check
            </div>
            <h1 className="font-display text-2xl font-medium text-[#2A211B] dark:text-[#FAF6F0]">
              Verify Your Admin Device
            </h1>
            <p className="text-xs leading-relaxed text-[#7A6A5C] dark:text-[#B6A79A]">
              You are signing into the Admin Atelier from a new browser or
              device as <strong>{user.email}</strong>. Confirm with a 6-digit
              Email OTP to continue.
            </p>
          </div>

          {!otpSent ? (
            <div className="space-y-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handleSendOtp}
                disabled={sendingOtp}
                className="w-full"
              >
                <KeyRound className="h-4 w-4" />
                {sendingOtp ? "Sending Code..." : "Send 6-Digit Email OTP"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={signOut}
                className="w-full text-xs"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <p className="rounded-2xl border border-[#C08457]/30 bg-white/80 dark:bg-[#251E19] p-3 text-center text-xs text-[#7A6A5C] dark:text-[#B6A79A]">
                Verification code sent to <strong>{otpMaskedEmail}</strong>.
                Valid for 10 minutes.
              </p>
              <div className="space-y-1.5">
                <Label htmlFor="admin-otp">Enter 6-Digit Code</Label>
                <Input
                  id="admin-otp"
                  required
                  maxLength={6}
                  inputMode="numeric"
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) =>
                    setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  className="text-center font-mono text-xl tracking-[0.4em]"
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={verifyingOtp || otpCode.length < 6}
                className="w-full"
              >
                {verifyingOtp ? "Verifying..." : "Verify & Unlock Atelier"}
              </Button>
              <div className="flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={sendingOtp}
                  className="text-[#C08457] hover:underline cursor-pointer"
                >
                  {sendingOtp ? "Resending..." : "Resend Code"}
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="text-[#7A6A5C] hover:text-[#B23A3A] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </form>
          )}
        </div>
      </LuxuryAuthBackdrop>
    );
  }

  const navItems = isSuperAdmin
    ? [
        ...ADMIN_NAV,
        {
          href: "/admin/activity-log",
          label: "Activity Log",
          icon: Activity,
        },
      ]
    : ADMIN_NAV;

  const commandActions = [
    ...navItems.map((n) => ({ label: `Go to ${n.label}`, href: n.href })),
    { label: "Create New Product", href: "/admin/products/new" },
    { label: "Create New Category", href: "/admin/categories/new" },
    { label: "Open Public Storefront", href: "/" },
  ].filter((a) => a.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <Link href="/admin" className="flex items-center gap-3 px-2">
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#C08457]/45 bg-[#FAF6F0]">
            <Image src="/logo.jpg" alt="Logo" fill className="object-cover" />
          </div>
          <div>
            <p className="font-display text-base font-semibold leading-none">
              Beautiful Crochets
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[var(--primary)]">
              {isSuperAdmin ? "Super Admin" : "Studio Admin"}
            </p>
          </div>
        </Link>

        <nav className="space-y-1">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-[#2A211B] text-[#FAF6F0] dark:bg-[#D9A67A] dark:text-[#14100D] shadow-sm"
                    : "text-[var(--muted)] hover:bg-[var(--accent)]/20 hover:text-[var(--text)]"
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-[var(--border-warm)] pt-4">
        <div className="flex items-center gap-2 rounded-2xl bg-emerald-500/10 px-3 py-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>Trusted Device Verified</span>
        </div>
        <Link
          href="/"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] px-3.5 py-2 text-xs font-medium hover:border-[var(--primary)] transition-colors"
        >
          <span>View Storefront</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <div className="px-2 text-[11px] text-[var(--muted)]">
          <p className="truncate font-medium text-[var(--text)]">
            {profile?.name || user.displayName}
          </p>
          <p className="truncate">{user.email}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-warm)] bg-[var(--surface)]/92 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {SidebarContent}
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-warm)] bg-[var(--surface)]/85 px-4 py-3 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
              className="rounded-xl border border-[var(--border-warm)] p-2 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 rounded-full border border-[var(--border-warm)] bg-[var(--bg)] px-4 py-1.5 text-xs text-[var(--muted)] hover:border-[var(--primary)] transition-colors cursor-pointer"
            >
              <Command className="h-3.5 w-3.5" />
              <span>Quick jump...</span>
              <kbd className="hidden rounded bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-mono sm:inline">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--bg)] cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-[#E8C4A0]" />
              ) : (
                <Moon className="h-4 w-4 text-[#6B4E3D]" />
              )}
            </button>
            <Button variant="ghost" size="sm" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>

        <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)]/70 px-6 py-4 text-xs text-[var(--muted)] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>{BRAND.name} · Executive Admin Atelier</span>
          <a
            href={BRAND.developerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--primary)] hover:underline underline-offset-4"
          >
            {BRAND.developedBy}
          </a>
        </footer>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-full w-72 bg-[var(--surface)] shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close admin menu"
              className="absolute right-4 top-4 p-2"
            >
              <X className="h-4 w-4" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      <Dialog open={paletteOpen} onOpenChange={setPaletteOpen}>
        <DialogContent className="max-w-md p-4">
          <DialogTitle className="sr-only">Admin Command Palette</DialogTitle>
          <Input
            autoFocus
            placeholder="Jump to products, orders, settings..."
            value={cmdQuery}
            onChange={(e) => setCmdQuery(e.target.value)}
          />
          <div className="mt-3 max-h-72 overflow-y-auto space-y-1">
            {commandActions.map((act) => (
              <button
                key={act.href}
                type="button"
                onClick={() => {
                  setPaletteOpen(false);
                  setCmdQuery("");
                  router.push(act.href);
                }}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm hover:bg-[var(--accent)]/25 cursor-pointer"
              >
                <span>{act.label}</span>
                <span className="text-xs text-[var(--muted)]">{act.href}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
