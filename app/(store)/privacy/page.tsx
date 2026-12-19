import type { Metadata } from "next";
import { BRAND } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy policy for ${BRAND.name}.`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
        Client Privacy
      </p>
      <h1 className="font-display text-4xl font-medium">Privacy Policy</h1>
      <div className="space-y-4 text-sm leading-relaxed text-[var(--muted)]">
        <p>
          {BRAND.name} respects your privacy. When you browse as a guest, any
          greeting name or shopping bag items are stored locally in your
          browser and never shared with third parties.
        </p>
        <p>
          When you sign in using Google Authentication to place an order or
          submit a product review, we collect only your name, email address,
          profile photo, and shipping address strictly for fulfilling your
          orders and providing order status updates.
        </p>
        <p>
          You may update or remove your saved shipping addresses anytime from
          your Account page, or email {BRAND.supportEmail} for account deletion.
        </p>
      </div>
    </div>
  );
}
