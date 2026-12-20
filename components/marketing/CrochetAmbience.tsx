"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const WOOL_TICKER = [
  "100% Organic Cotton Yarn",
  "Hand-Looped Merino Wool",
  "Everlasting Crochet Florals",
  "Crafted Beyond the Ordinary",
  "Small-Batch Heirloom Pieces",
  "Made With Love · Priced in INR (₹)",
  "Instagram Studio Concierge",
  "Bespoke Bridal & Nursery Sets",
];

export function WoolTickerStrip() {
  const repeated = [...WOOL_TICKER, ...WOOL_TICKER];
  return (
    <div className="relative overflow-hidden border-y border-[#E8C4A0]/35 bg-[#2A211B] py-3 text-[#F3D8BA]">
      <div className="animate-marquee items-center gap-8 px-4 text-xs font-medium uppercase tracking-[0.22em]">
        {repeated.map((text, idx) => (
          <span key={`${text}-${idx}`} className="inline-flex items-center gap-3 whitespace-nowrap">
            <Sparkles className="h-3.5 w-3.5 text-[#C08457]" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function StitchDivider() {
  return (
    <div
      aria-hidden="true"
      className="mx-auto flex max-w-7xl items-center justify-center gap-4 px-6 py-4"
    >
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C08457]/40 to-transparent" />
      <motion.svg
        viewBox="0 0 80 28"
        className="h-7 w-20 text-[#C08457]"
        animate={{ y: [0, -2, 0] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      >
        <path
          d="M4 14 Q14 2 24 14 T44 14 T64 14 T76 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="40" cy="14" r="3" fill="currentColor" />
      </motion.svg>
      <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C08457]/40 to-transparent" />
    </div>
  );
}

import type { SiteContent } from "@/types";
import { DEFAULT_SITE_CONTENT } from "@/lib/constants";

export function FloatingWoolShowcase({
  content = DEFAULT_SITE_CONTENT,
}: {
  content?: SiteContent;
}) {
  const skeins = [
    { name: "Warm Cream Cotton", hex: "#FAF6F0", accent: "#E8C4A0" },
    { name: "Caramel Merino", hex: "#C08457", accent: "#F0D1AE" },
    { name: "Dusty Rose Velvet", hex: "#C98C8E", accent: "#F5D9DA" },
    { name: "Walnut Heirloom", hex: "#6B4E3D", accent: "#D9A67A" },
    { name: "Sage Botanical", hex: "#768B72", accent: "#DCE6D8" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          {content.woolLabel}
        </p>
        <h2 className="mt-2 font-display text-3xl font-medium sm:text-4xl">
          {content.woolHeading}
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          {content.woolSubheading}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {skeins.map((skein, idx) => (
          <motion.div
            key={skein.name}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: idx * 0.08, duration: 0.45 }}
            whileHover={{ y: -6 }}
            className="glass-luxury flex flex-col items-center rounded-3xl p-5 text-center shadow-sm transition-shadow hover:shadow-luxury"
          >
            <motion.svg
              viewBox="0 0 100 100"
              className="h-20 w-20"
              animate={{ rotate: [0, 3, 0, -3, 0] }}
              transition={{
                duration: 6 + idx,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <circle
                cx="50"
                cy="50"
                r="38"
                fill={skein.hex}
                stroke="#2A211B"
                strokeOpacity="0.18"
                strokeWidth="2"
              />
              <path
                d="M20 42 Q50 22 80 42"
                fill="none"
                stroke={skein.accent}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M16 58 Q50 36 84 58"
                fill="none"
                stroke={skein.accent}
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M28 24 Q62 50 36 84"
                fill="none"
                stroke="#2A211B"
                strokeOpacity="0.22"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M58 16 Q72 52 54 86"
                fill="none"
                stroke={skein.accent}
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M78 74 C90 78, 94 64, 96 54"
                fill="none"
                stroke={skein.hex}
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </motion.svg>
            <p className="mt-3 font-display text-sm font-medium">{skein.name}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
