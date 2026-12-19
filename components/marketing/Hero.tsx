"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";

export function Hero() {
  const { displayGreetingName } = useAuth();

  return (
    <section className="relative isolate overflow-hidden bg-[#2A211B] text-[#FAF6F0]">
      {/* Full-bleed background */}
      <div className="absolute inset-0 -z-10">
        <Image
          src="/hero/hero-main.svg"
          alt="Luxury handmade crochet stitchwork"
          fill
          priority
          className="object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#14100D]/85 via-[#2A211B]/65 to-transparent" />
      </div>

      {/* Floating decorative yarn & crochet thread SVG */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 260 260"
        className="pointer-events-none absolute right-10 top-12 hidden h-56 w-56 text-[#E8C4A0]/35 lg:block"
        animate={{ y: [0, -14, 0], rotate: [0, 4, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      >
        <circle
          cx="130"
          cy="130"
          r="98"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
        <path
          d="M58 148 C 58 88, 108 58, 146 68 C 188 78, 206 128, 174 166 C 142 204, 86 196, 86 150 C 86 118, 118 102, 142 114"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M36 218 L216 38"
          stroke="#C08457"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </motion.svg>

      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl space-y-7"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C4A0]/35 bg-[#FAF6F0]/10 px-4 py-1.5 text-xs font-medium tracking-widest uppercase text-[#E8C4A0] backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5" />
            {displayGreetingName
              ? `Welcome back, ${displayGreetingName}`
              : "Small-Batch Artisan Crochet"}
          </div>

          <h1 className="font-display text-5xl font-medium tracking-tight leading-[1.03] text-[#FAF6F0] sm:text-6xl lg:text-7xl">
            Heirloom Crochet,{" "}
            <span className="font-accent italic font-normal text-[#E8C4A0]">
              Woven Slowly
            </span>{" "}
            by Hand.
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#FAF6F0]/80 sm:text-lg">
            Every tote, waffle throw, and botanical bouquet is patiently
            hand-looped in our studio from organic cotton and fine merino—made
            to be cherished for decades.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button
              asChild
              size="lg"
              className="bg-[#C08457] text-white hover:bg-[#D9A67A] hover:text-[#14100D]"
            >
              <Link href="/shop">
                Shop the Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-[#E8C4A0]/45 text-[#FAF6F0] hover:bg-[#FAF6F0]/10 hover:text-white"
            >
              <Link href="/custom-order">Commission Custom Piece</Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-8 pt-6 text-xs uppercase tracking-[0.2em] text-[#E8C4A0]/80">
            <span>100% Organic Fibers</span>
            <span>·</span>
            <span>Small-Batch Studio</span>
            <span>·</span>
            <span>Cash on Delivery</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
