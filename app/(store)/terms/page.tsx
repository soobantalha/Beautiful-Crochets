import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of service for ${BRAND.name}.`,
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
        House Guidelines
      </p>
      <h1 className="font-display text-4xl font-medium">Terms of Service</h1>
      <div className="space-y-4 text-sm leading-relaxed text-[var(--muted)]">
        <p>
          Every item crafted at {BRAND.name} is handmade in small batches.
          Subtle variations in stitch tension and natural fiber shade are the
          hallmark of authentic handcraft and not manufacturing defects.
        </p>
        <p>
          Custom commission timelines are agreed upon prior to crafting. Cash on
          Delivery (COD) orders are confirmed via email or WhatsApp before
          dispatch.
        </p>
        <p>
          Platform engineering and design architecture by {BRAND.developer}.
        </p>
      </div>
    </div>
  );
}
