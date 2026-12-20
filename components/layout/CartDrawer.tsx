"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCartStore } from "@/stores/cartStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice } from "@/lib/utils";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export function CartDrawer({
  freeShippingThreshold = DEFAULT_SITE_SETTINGS.freeShippingThreshold,
}: {
  freeShippingThreshold?: number;
}) {
  const router = useRouter();
  const { items, isOpen, closeCart, updateQty, removeItem } = useCartStore();
  const { user, signIn } = useAuth();

  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0
  );
  const hasUnpriced = items.some((i) => !i.price || i.price <= 0);
  const progress = Math.min(
    100,
    Math.round((subtotal / Math.max(1, freeShippingThreshold)) * 100)
  );
  const remaining = Math.max(0, freeShippingThreshold - subtotal);

  const handleCheckout = async () => {
    if (!user) {
      const profile = await signIn();
      if (!profile) return;
    }
    closeCart();
    router.push("/checkout");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-[#14100D]/55 backdrop-blur-sm"
          />

          <motion.aside
            aria-label="Shopping Bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[var(--border-warm)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-warm)] px-6 py-5">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[var(--primary)]" />
                <h2 className="font-display text-xl font-medium">
                  Your Atelier Bag
                </h2>
              </div>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Close bag"
                className="rounded-full p-2 text-[var(--muted)] hover:bg-[var(--accent)]/20 hover:text-[var(--text)] transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-[var(--border-warm)] bg-[var(--bg)]/60 px-6 py-3.5">
                <p className="text-xs font-medium text-[var(--text)]">
                  {remaining === 0
                    ? "You've unlocked complimentary studio shipping ✨"
                    : `Add ${formatPrice(remaining)} more for complimentary shipping`}
                </p>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--accent)]/30">
                  <div
                    className="h-full rounded-full bg-[#C08457] transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)]/25 text-[var(--primary)]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-xl font-medium">
                    Your bag is empty
                  </h3>
                  <p className="mt-2 max-w-xs text-sm text-[var(--muted)]">
                    Explore our small-batch crochet bags, heirlooms, and
                    botanical bouquets.
                  </p>
                  <Button
                    asChild
                    variant="primary"
                    className="mt-6"
                    onClick={closeCart}
                  >
                    <Link href="/shop">Explore the Collection</Link>
                  </Button>
                </div>
              ) : (
                <ul className="space-y-5">
                  {items.map((item) => (
                    <li
                      key={item.productId}
                      className="flex gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/45 p-3"
                    >
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={closeCart}
                        className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--accent)]/20"
                      >
                        <Image
                          src={item.image || "/products/sample-tote/main.svg"}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/shop/${item.slug}`}
                            onClick={closeCart}
                            className="font-display text-sm font-medium leading-snug hover:text-[var(--primary)]"
                          >
                            {item.title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId)}
                            aria-label={`Remove ${item.title}`}
                            className="text-[var(--muted)] hover:text-[var(--error)] transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex items-center justify-between">
                          <div className="inline-flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)]">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              onClick={() =>
                                updateQty(item.productId, item.qty - 1)
                              }
                              className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-7 text-center text-xs font-semibold">
                              {item.qty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              onClick={() =>
                                updateQty(item.productId, item.qty + 1)
                              }
                              className="p-1.5 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-xs font-semibold">
                            {item.price ? formatPrice(item.price * item.qty) : "On Request"}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[var(--border-warm)] bg-[var(--surface)] px-6 py-5 space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-[var(--muted)]">Estimated Subtotal</span>
                  <span className="font-display text-lg font-semibold">
                    {hasUnpriced ? "Confirmed on Instagram" : formatPrice(subtotal)}
                  </span>
                </div>
                <p className="text-xs text-[var(--muted)]">
                  Book your order for studio review — pricing & details are
                  finalized directly on Instagram DM.
                </p>
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  className="w-full"
                  onClick={handleCheckout}
                >
                  {user ? "Book Order for Review" : "Sign In & Book Order"}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
