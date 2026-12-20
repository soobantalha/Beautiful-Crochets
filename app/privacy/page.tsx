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
          {BRAND.name} respects your privacy. When you browse as an unnamed
          guest, shopping bag items remain stored locally in your browser.
        </p>
        <p>
          When you sign in via Google Authentication or provide your name, we
          collect your active user ID (UID), name, email address, phone number,
          Instagram handle (optional), and shipping address in order to review,
          confirm, and coordinate your handmade orders.
        </p>
        <p>
          <strong>Operational Ledger & Activity Logging (Google Sheets):</strong>{" "}
          For internal order management, customer support on Instagram, and
          atelier security, {BRAND.name} logs your name, active user ID,
          contact email/phone, site pages or features used, and booked order IDs
          and statuses into a private studio Google Sheets ledger operated by{" "}
          {BRAND.name}. We never sell or share this operational data with third
          parties.
        </p>
        <p>
          Admin and Super Admin logins from unrecognized browsers or devices
          are additionally protected with a one-time Email OTP verification
          check and security audit entry.
        </p>
        <p>
          You may update or remove saved shipping addresses anytime from your
          Account page, or email{" "}
          <a
            href={`mailto:${BRAND.supportEmail}`}
            className="text-[var(--primary)] underline"
          >
            {BRAND.supportEmail}
          </a>{" "}
          to request deletion of your profile records.
        </p>
      </div>
    </div>
  );
}
