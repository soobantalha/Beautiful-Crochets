"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  Sun,
  Moon,
  Menu,
  X,
  User,
  ShieldCheck,
  LogOut,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useCartStore } from "@/stores/cartStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { useTheme } from "@/components/providers/ThemeProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/custom-order", label: "Custom Orders" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const {
    user,
    profile,
    displayGreetingName,
    visitorId,
    isAdmin,
    signingIn,
    signIn,
    signOut,
  } = useAuth();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 28);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountMenuOpen(false);
  }, [pathname]);

  const totalItems = mounted
    ? items.reduce((sum, item) => sum + item.qty, 0)
    : 0;

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300 border-b",
        scrolled
          ? "bg-[var(--bg)]/88 backdrop-blur-xl border-[var(--border-warm)] py-2.5 shadow-sm"
          : "bg-[var(--bg)]/72 backdrop-blur-md border-transparent py-4"
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 focus-visible:outline-none"
        >
          <div className="relative h-10 w-10 overflow-hidden rounded-full border border-[#C08457]/40 bg-[#FAF6F0] shadow-sm transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo.jpg"
              alt="Beautiful Crochets Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--text)] leading-none">
              Beautiful Crochets
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-[var(--muted)] mt-1">
              Crafted Beyond the Ordinary
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8"
        >
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "link-underline text-sm font-medium transition-colors",
                  active
                    ? "text-[var(--primary)]"
                    : "text-[var(--text)]/85 hover:text-[var(--primary)]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {mounted && displayGreetingName && (
            <span
              title={visitorId ? `Atelier ID: ${visitorId}` : undefined}
              className="hidden lg:inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/25 px-3 py-1 text-xs font-medium text-[var(--text)]"
            >
              <Sparkles className="h-3 w-3 text-[var(--primary)]" />
              Hi, {displayGreetingName.split(" ")[0]}
              {visitorId && !user && (
                <span className="ml-1 rounded-full bg-[var(--surface)]/80 px-1.5 py-0.5 text-[10px] font-mono text-[var(--muted)]">
                  {visitorId}
                </span>
              )}
            </span>
          )}

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] text-[var(--text)] hover:border-[var(--primary)] transition-colors cursor-pointer"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4 text-[#E8C4A0]" />
            ) : (
              <Moon className="h-4 w-4 text-[#6B4E3D]" />
            )}
          </button>

          <div className="relative">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  aria-label="Account menu"
                  className="flex items-center gap-2 rounded-full border border-[var(--border-warm)] bg-[var(--surface)] p-1 pr-3 text-xs font-medium hover:border-[var(--primary)] transition-colors cursor-pointer"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={profile?.name || "Account"}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  )}
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {(profile?.name || user.displayName || "Account").split(" ")[0]}
                  </span>
                </button>

                <AnimatePresence>
                  {accountMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.16 }}
                      className="absolute right-0 mt-2 w-56 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-2 shadow-luxury"
                    >
                      <div className="px-3 py-2 border-b border-[var(--border-warm)] mb-1">
                        <p className="text-xs font-semibold truncate">
                          {profile?.name || user.displayName || "Atelier Guest"}
                        </p>
                        <p className="text-[11px] text-[var(--muted)] truncate">
                          {user.email}
                        </p>
                      </div>
                      <Link
                        href="/account"
                        className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-[var(--accent)]/20 transition-colors"
                      >
                        <User className="h-4 w-4 text-[var(--primary)]" />
                        My Account & Orders
                      </Link>
                      {isAdmin && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[var(--primary)] hover:bg-[var(--accent)]/20 transition-colors"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin Atelier
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={signOut}
                        className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-[var(--error)] hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={signIn}
                disabled={signingIn}
                className="hidden sm:inline-flex h-9 rounded-full"
              >
                {signingIn ? "Signing in..." : "Sign In"}
              </Button>
            )}
          </div>

          <button
            type="button"
            onClick={openCart}
            aria-label={`Open shopping bag (${totalItems} items)`}
            className="relative flex h-9 items-center gap-2 rounded-full bg-[#2A211B] px-3.5 text-xs font-medium text-[#FAF6F0] hover:bg-[#C08457] dark:bg-[#D9A67A] dark:text-[#14100D] dark:hover:bg-[#E8C4A0] transition-colors cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Bag</span>
            {totalItems > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C08457] px-1.5 text-[11px] font-bold text-white dark:bg-[#14100D] dark:text-[#FAF6F0]">
                {totalItems}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle mobile menu"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[var(--border-warm)] bg-[var(--surface)] md:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-2xl px-4 py-3 text-base font-medium hover:bg-[var(--accent)]/20"
                >
                  {link.label}
                </Link>
              ))}
              {!user && (
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full"
                    disabled={signingIn}
                    onClick={signIn}
                  >
                    {signingIn ? "Signing in..." : "Sign In with Google"}
                  </Button>
                </div>
              )}
              {isAdmin && (
                <Link
                  href="/admin"
                  className="block rounded-2xl px-4 py-3 text-base font-semibold text-[var(--primary)] hover:bg-[var(--accent)]/20"
                >
                  Admin Atelier
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
