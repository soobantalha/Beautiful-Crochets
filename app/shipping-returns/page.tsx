import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Shipping & Returns",
  description: `Shipping and returns information for ${BRAND.name}.`,
};

export default function ShippingReturnsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
        Dispatch & Care
      </p>
      <h1 className="font-display text-4xl font-medium">Shipping & Returns</h1>
      <div className="space-y-4 text-sm leading-relaxed text-[var(--muted)]">
        <p>
          <strong>Studio Dispatch:</strong> Ready-to-ship items leave our
          atelier within 2–3 business days in protective cotton dust bags.
          Orders above ₹2,999 enjoy complimentary shipping.
        </p>
        <p>
          <strong>Bespoke Commissions:</strong> Made-to-order pieces require
          1–4 weeks depending on stitch complexity and size.
        </p>
        <p>
          <strong>Returns & Exchanges:</strong> Unused, unworn ready-to-ship
          pieces may be returned within 14 days of delivery. Due to their
          personalized nature, bespoke custom orders are final sale unless
          damaged in transit.
        </p>
      </div>
    </div>
  );
}
