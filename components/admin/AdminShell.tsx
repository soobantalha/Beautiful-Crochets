"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Command,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Lock,
  Mail,
  Menu,
  Moon,
  Package,
  Palette,
  Settings,
  ShoppingBag,
  Star,
  Sun,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/primitives";
import { Input } from "@/components/ui/input";

const ADMIN_NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: ShoppingBag },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/custom-orders", label: "Custom Orders", icon: Palette },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, loading, isAdmin, isSuperAdmin, signIn, signOut } =
    useAuth();
  const { theme, toggleTheme } = useTheme();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)]">
        <div className="h-12 w-48 rounded-full skeleton-warm" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center shadow-luxury space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)]/30 text-[var(--primary)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-medium">
            Atelier Admin Sign-In
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Sign in with your authorized Google account to manage Beautiful
            Crochets inventory, orders, and studio settings.
          </p>
          <Button variant="primary" size="lg" onClick={signIn} className="w-full">
            Sign In with Google
          </Button>
          <Link
            href="/"
            className="block text-xs text-[var(--muted)] hover:text-[var(--primary)]"
          >
            ← Back to Storefront
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4">
        <div className="w-full max-w-md rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center shadow-luxury space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-[#B23A3A]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-medium">Access Restricted</h1>
          <p className="text-sm text-[var(--muted)]">
            Signed in as <strong>{user.email}</strong>. This account has role{" "}
            <code className="rounded bg-[var(--accent)]/25 px-1.5 py-0.5 text-xs">
              {profile?.role || "customer"}
            </code>{" "}
            and does not have admin privileges.
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild variant="primary">
              <Link href="/">Return to Boutique</Link>
            </Button>
            <Button variant="ghost" onClick={signOut}>
              Sign Out
            </Button>
          </div>
        </div>
      </div>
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
          <div className="relative h-9 w-9 overflow-hidden rounded-xl border border-[var(--border-warm)]">
            <Image src="/logo.svg" alt="Logo" fill className="object-cover" />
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
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-warm)] bg-[var(--surface)] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">
          {SidebarContent}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-warm)] bg-[var(--surface)]/85 px-4 py-3 backdrop-blur-md sm:px-8">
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

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-8">{children}</main>

        {/* Admin Dashboard Footer */}
        <footer className="border-t border-[var(--border-warm)] bg-[var(--surface)]/60 px-6 py-4 text-xs text-[var(--muted)] flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>{BRAND.name} · Admin Atelier</span>
          <span className="font-medium text-[var(--primary)]">
            {BRAND.developedBy}
          </span>
        </footer>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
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

      {/* Cmd+K Command Palette */}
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
