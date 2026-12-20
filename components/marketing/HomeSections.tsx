"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  HeartHandshake,
  Leaf,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function BrandStoryStrip() {
  const pillars = [
    {
      icon: Sparkles,
      title: "18+ Hours Per Piece",
      desc: "Each garment and heirloom bag is shaped stitch by stitch without industrial shortcuts.",
    },
    {
      icon: Leaf,
      title: "Pure Natural Fibers",
      desc: "Mercerized organic cotton, fine merino wool, and soft bamboo blends gentle on skin.",
    },
    {
      icon: HeartHandshake,
      title: "Made to Last Decades",
      desc: "Reinforced seams, thoughtful blocking, and care cards so every piece ages gracefully.",
    },
  ];

  return (
    <section className="border-b border-[var(--border-warm)] bg-[var(--surface)]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-[var(--border-warm)] px-4 sm:px-6 md:grid-cols-3 md:divide-x md:divide-y-0 lg:px-8">
        {pillars.map((item, idx) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.1, duration: 0.5 }}
            className="flex items-start gap-4 py-8 md:px-8 first:md:pl-0 last:md:pr-0"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-medium">{item.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">
                {item.desc}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function FeaturedCategories({
  categories,
}: {
  categories: Category[];
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Curated Editions
          </p>
          <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
            Explore by Craft & Silhouette
          </h2>
        </div>
        <Link
          href="/shop"
          className="link-underline text-sm font-medium text-[var(--text)]"
        >
          View Full Catalog →
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.slice(0, 6).map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.06 }}
          >
            <Link
              href={`/shop?category=${cat.slug}`}
              className="group relative flex h-64 overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-luxury"
            >
              <Image
                src={cat.image || "/products/sample-tote/main.svg"}
                alt={cat.name}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#14100D]/80 via-[#14100D]/25 to-transparent" />
              <div className="relative mt-auto p-6 text-[#FAF6F0]">
                <h3 className="font-display text-2xl font-medium">{cat.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs text-[#FAF6F0]/80">
                  {cat.description}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

export function BestSellersCarousel({ products }: { products: Product[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const offset = dir === "left" ? -360 : 360;
    scrollRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section className="bg-[var(--surface)]/65 py-20 border-y border-[var(--border-warm)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
              Studio Icons
            </p>
            <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
              Most Loved Pieces
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scroll("left")}
              aria-label="Scroll left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] hover:border-[var(--primary)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              aria-label="Scroll right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] hover:border-[var(--primary)] transition-colors cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scrollbar-none"
          style={{ scrollbarWidth: "none" }}
        >
          {products.map((product) => (
            <div
              key={product.id}
              className="min-w-[270px] sm:min-w-[300px] snap-start"
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CustomOrdersBanner() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-[#E8C4A0]/35 bg-[#211813] px-6 py-14 text-[#FAF6F0] sm:px-12 lg:px-16 lg:py-20 shadow-luxury">
        <Image
          src="/logo.jpg"
          alt=""
          aria-hidden="true"
          fill
          className="object-cover scale-125 opacity-18 blur-2xl pointer-events-none"
        />
        <div className="relative z-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-5">
            <span className="inline-block rounded-full border border-[#E8C4A0]/35 px-4 py-1 text-xs uppercase tracking-[0.22em] text-[#E8C4A0]">
              Made Just For You
            </span>
            <h2 className="font-display text-3xl font-medium sm:text-5xl leading-tight">
              Commission a{" "}
              <span className="font-accent italic font-normal text-[#E8C4A0]">
                Bespoke Heirloom
              </span>
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-[#FAF6F0]/80">
              Dreaming of a wedding shawl in champagne silk, a nursery blanket
              in sage and cream, or custom-sized knitwear? Share your palette,
              measurements, and timeline—our makers will craft it from scratch.
            </p>
            <div className="pt-2">
              <Button
                asChild
                size="lg"
                className="bg-[#E8C4A0] text-[#14100D] hover:bg-white"
              >
                <Link href="/custom-order">
                  Start Custom Request
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto aspect-square max-w-xs overflow-hidden rounded-3xl border border-[#E8C4A0]/30">
              <Image
                src="/logo.jpg"
                alt="Beautiful Crochets Studio Seal"
                fill
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  {
    name: "Elena V.",
    city: "New York",
    quote:
      "The Sunburst Tote holds everything gracefully and the stitch density feels like boutique couture.",
  },
  {
    name: "Amina S.",
    city: "London",
    quote:
      "Ordered the Waffle Throw for our reading nook—wrapped in linen ribbon with the sweetest care card.",
  },
  {
    name: "Clara M.",
    city: "Toronto",
    quote:
      "My Meadow Cardigan gets compliments every single time I wear it. Zero itch, pure luxury.",
  },
  {
    name: "Zoya K.",
    city: "Dubai",
    quote:
      "The custom bridal bouquet looks sculptural and timeless. It will live on our vanity forever.",
  },
];

export function TestimonialsMarquee() {
  const repeated = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="overflow-hidden border-y border-[var(--border-warm)] bg-[var(--surface)]/50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 mb-10 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          Collector Notes
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium">
          Cherished Around the World
        </h2>
      </div>

      <div className="relative w-full overflow-hidden">
        <div className="animate-marquee gap-6 px-4">
          {repeated.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="w-80 shrink-0 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
            >
              <div className="flex gap-1 text-[#C08457]">
                {Array.from({ length: 5 }).map((_, s) => (
                  <Star key={s} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <p className="mt-4 font-accent italic text-lg leading-relaxed text-[var(--text)]">
                “{item.quote}”
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                {item.name} · {item.city}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GalleryStrip() {
  const tiles = [
    { src: "/gallery/gallery-1.svg", alt: "Morning stitches in warm light" },
    { src: "/gallery/gallery-2.svg", alt: "Natural dyed yarns" },
    { src: "/gallery/gallery-3.svg", alt: "Slow atelier craftsmanship" },
    { src: "/gallery/gallery-4.svg", alt: "Heirloom crochet pieces" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center text-center mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          From the Studio Journal
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium">
          @beautifulcrochets
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map((tile) => (
          <div
            key={tile.src}
            className="group relative aspect-square overflow-hidden rounded-3xl border border-[var(--border-warm)] shadow-sm"
          >
            <Image
              src={tile.src}
              alt={tile.alt}
              fill
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </section>
  );
}

export function NewsletterBand() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Subscription failed");
      toast.success("Welcome to the Atelier Journal.");
      setEmail("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not subscribe");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="border-t border-[var(--border-warm)] bg-[var(--accent)]/20 py-16">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          Private Drops & Care Notes
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
          Join the Atelier Letters
        </h2>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Early access to seasonal small-batch drops, limited yarn colorways,
          and heirloom care guides.
        </p>
        <form
          onSubmit={handleSubscribe}
          className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
        >
          <Input
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Joining..." : "Subscribe"}
          </Button>
        </form>
      </div>
    </section>
  );
}
