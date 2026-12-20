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
          <strong>Order Booking & Studio Review:</strong> Submitting an order
          on {BRAND.name} books your request in <em>In Review</em> status with
          no upfront payment required on the website. Our atelier team reviews
          yarn availability and either <strong>Accepts</strong> or{" "}
          <strong>Declines</strong> your order. Upon acceptance, pricing,
          payment terms, and delivery are coordinated directly with you via
          Instagram DM or email ({BRAND.supportEmail}).
        </p>
        <p>
          <strong>Operational Records:</strong> By using this website, you
          acknowledge that active user identifiers, name, contact details,
          visited pages/features, and order references are recorded in our
          private Firebase & Google Sheets operational systems strictly to
          deliver and support your orders, as detailed in our Privacy Policy.
        </p>
        <p>
          Platform engineering and design architecture by{" "}
          <a
            href={BRAND.developerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[var(--primary)] underline underline-offset-4"
          >
            {BRAND.developer}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
