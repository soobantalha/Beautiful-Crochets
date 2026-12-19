import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, ExternalLink, Heart, Leaf, Sparkles } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Our Story",
  description:
    "Discover the slow-craft heritage behind Beautiful Crochets—organic yarns, patient hand-looping, and digital craft by Sooban Talha Technologies.",
};

export default function AboutPage() {
  const timeline = [
    {
      year: "2021",
      title: "The First Skein",
      desc: "Born at a sunlit dining table with a single brass hook and three skeins of organic cream cotton.",
    },
    {
      year: "2023",
      title: "Small-Batch Atelier",
      desc: "Expanded into a collective of skilled fiber artists crafting heirloom blankets, cardigans, and totes.",
    },
    {
      year: "2025",
      title: "Botanical Everlastings",
      desc: "Introduced our signature velvet rose & eucalyptus bouquets—keepsake florals that never wilt.",
    },
    {
      year: "2026",
      title: "The Digital Boutique",
      desc: "Launched our bespoke storefront, engineered by Sooban Talha Technologies for zero-compromise craft.",
    },
  ];

  const values = [
    {
      icon: Heart,
      title: "Human Tempo",
      desc: "No factory looms. Every stitch carries the natural rhythm and warmth of human hands.",
    },
    {
      icon: Leaf,
      title: "Earth-First Fibers",
      desc: "Mercerized organic cotton, cruelty-free merino, and biodegradable linen wrapping.",
    },
    {
      icon: Sparkles,
      title: "Heirloom Tension",
      desc: "Tightly balanced gauges and hand-blocked silhouettes built to last across generations.",
    },
    {
      icon: Award,
      title: "Digital Craftsmanship",
      desc: "Architected by Sooban Talha Technologies.",
      href: BRAND.developerUrl,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-24">
      {/* Editorial 2-column Intro */}
      <section className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Our Heritage
          </p>
          <h1 className="font-display text-4xl font-medium leading-tight sm:text-6xl">
            Every Loop Tells a{" "}
            <span className="font-accent italic font-normal text-[var(--primary)]">
              Quiet Story
            </span>
          </h1>
          <p className="text-base leading-relaxed text-[var(--muted)]">
            At Beautiful Crochets, we believe objects you hold every day—your
            morning market tote, the throw draped over your armchair, the
            cardigan you reach for every autumn—deserve soul, patience, and
            tactile beauty.
          </p>
          <p className="text-base leading-relaxed text-[var(--muted)]">
            Each creation begins as raw natural yarn, chosen for weight,
            breathability, and subtle matte luster, then transformed stitch by
            stitch into timeless heirlooms.
          </p>
          <div className="pt-2 flex flex-wrap gap-4">
            <Button asChild variant="primary" size="lg">
              <Link href="/shop">Explore the Collection</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/custom-order">Commission a Piece</Link>
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[#FAF6F0] shadow-luxury">
            <Image
              src="/logo.jpg"
              alt="Beautiful Crochets Brand Seal"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Meet the Maker */}
      <section className="grid grid-cols-1 items-center gap-12 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 sm:p-12 lg:grid-cols-12 shadow-luxury">
        <div className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden rounded-3xl">
            <Image
              src="/about/maker.svg"
              alt="Hand-dyed natural yarns"
              fill
              className="object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Meet the Atelier
          </p>
          <h2 className="font-display text-3xl font-medium sm:text-4xl">
            Crafted Beyond the Ordinary.
          </h2>
          <p className="text-base leading-relaxed text-[var(--muted)]">
            Our studio brings together master crocheters who spend between 6
            and 40 hours on each item. No two pieces are mathematically
            identical—that gentle fingerprint of hand-tension is the signature
            of true artisanal luxury.
          </p>
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Engineering & Digital Atelier
            </p>
            <a
              href={BRAND.developerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center gap-2 font-display text-lg font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors"
            >
              {BRAND.developedBy}
              <ExternalLink className="h-4 w-4 text-[var(--primary)]" />
            </a>
            <p className="mt-1 text-sm text-[var(--muted)]">
              This bespoke storefront and atelier management platform is
              thoughtfully crafted by{" "}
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
      </section>

      {/* Timeline */}
      <section>
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Studio Milestones
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
            From One Hook to Worldwide Homes
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-4">
          {timeline.map((step) => (
            <div
              key={step.year}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <span className="font-display text-3xl font-semibold text-[var(--primary)]">
                {step.year}
              </span>
              <h3 className="mt-3 font-display text-xl font-medium">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Values Grid */}
      <section>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((val) => (
            <div
              key={val.title}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
                <val.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-xl font-medium">
                {val.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                {val.href ? (
                  <>
                    Architected by{" "}
                    <a
                      href={val.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-[var(--primary)] underline underline-offset-4"
                    >
                      {BRAND.developer}
                    </a>
                    .
                  </>
                ) : (
                  val.desc
                )}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
