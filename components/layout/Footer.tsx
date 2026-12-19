import Link from "next/link";
import Image from "next/image";
import { BRAND } from "@/lib/constants";
import type { SiteSettings } from "@/types";

export function Footer({ settings }: { settings?: SiteSettings }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border-warm)] bg-[#2A211B] text-[#FAF6F0] dark:bg-[#0D0A08]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="relative h-12 w-12 overflow-hidden rounded-full border border-[#E8C4A0]/45 bg-[#FAF6F0]">
                <Image
                  src="/logo.jpg"
                  alt="Beautiful Crochets Logo"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="font-display text-2xl font-medium tracking-tight text-[#FAF6F0]">
                  {BRAND.name}
                </h3>
                <p className="font-accent italic text-sm text-[#E8C4A0]">
                  {BRAND.shortTagline}
                </p>
              </div>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#FAF6F0]/75">
              Slow-made luxury crochet pieces crafted stitch by stitch from
              organic cottons, fine merino, and botanical-dyed yarns. Designed
              to become modern family heirlooms.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs uppercase tracking-widest text-[#E8C4A0]">
              {settings?.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Instagram
                </a>
              )}
              {settings?.socialLinks?.whatsapp && (
                <a
                  href={settings.socialLinks.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition-colors"
                >
                  Facebook
                </a>
              )}
            </div>
          </div>

          {/* Atelier Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8C4A0]">
              Collections
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li>
                <Link href="/shop" className="hover:text-white transition-colors">
                  All Pieces
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bags-totes"
                  className="hover:text-white transition-colors"
                >
                  Bags & Totes
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=cardigans-apparel"
                  className="hover:text-white transition-colors"
                >
                  Cardigans
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=blankets-throws"
                  className="hover:text-white transition-colors"
                >
                  Heirloom Throws
                </Link>
              </li>
              <li>
                <Link
                  href="/custom-order"
                  className="hover:text-white transition-colors"
                >
                  Bespoke Orders
                </Link>
              </li>
            </ul>
          </div>

          {/* House Links */}
          <div className="md:col-span-2 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8C4A0]">
              The House
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-white transition-colors"
                >
                  Contact Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/account"
                  className="hover:text-white transition-colors"
                >
                  My Account
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-returns"
                  className="hover:text-white transition-colors"
                >
                  Shipping & Returns
                </Link>
              </li>
            </ul>
          </div>

          {/* Policies & Care */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E8C4A0]">
              Client Care
            </h4>
            <ul className="space-y-2.5 text-sm text-[#FAF6F0]/75">
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li className="pt-2 text-xs text-[#FAF6F0]/60">
                Studio Inquiries:{" "}
                <a
                  href={`mailto:${settings?.contactEmail || BRAND.supportEmail}`}
                  className="text-[#E8C4A0] hover:underline"
                >
                  {settings?.contactEmail || BRAND.supportEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom signature bar with clickable Sooban Talha Technologies link */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#FAF6F0]/12 pt-8 text-xs text-[#FAF6F0]/65 sm:flex-row">
          <p>
            © {year} {BRAND.name}. All rights reserved.
          </p>
          <a
            href={BRAND.developerUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-[#E8C4A0]/30 bg-[#FAF6F0]/5 px-4 py-1.5 text-[#E8C4A0] font-medium tracking-wide transition-colors hover:border-[#E8C4A0] hover:bg-[#E8C4A0]/15 hover:text-white"
          >
            Developed by <span className="underline underline-offset-4">{BRAND.developer}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
