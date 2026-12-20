"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";

import type { SiteContent } from "@/types";
import { DEFAULT_SITE_CONTENT } from "@/lib/constants";

export function Hero({ content = DEFAULT_SITE_CONTENT }: { content?: SiteContent }) {
  const { displayGreetingName } = useAuth();

  return (
    <section className="relative isolate overflow-hidden bg-[#211813] text-[#FAF6F0]">
      {/* Ambient blurred full-bleed backdrop using the real uploaded logo */}
      <div className="pointer-events-none absolute inset-0 -z-20 overflow-hidden">
        <Image
          src="/logo.jpg"
          alt=""
          aria-hidden="true"
          fill
          priority
          className="object-cover scale-125 opacity-32 blur-2xl saturate-125"
        />
      </div>
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(circle at 76% 48%, rgba(232,196,160,0.34) 0%, rgba(192,132,87,0.18) 28%, rgba(33,24,19,0.92) 72%), linear-gradient(125deg, rgba(20,16,13,0.92) 0%, rgba(42,33,27,0.74) 55%, rgba(20,16,13,0.88) 100%)",
        }}
      />

      {/* Subtle golden orbital frame behind centerpiece */}
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 90, repeat: Infinity, ease: "linear" }}
        className="pointer-events-none absolute -right-24 top-1/2 hidden h-[540px] w-[540px] -translate-y-1/2 rounded-full border border-[#E8C4A0]/18 lg:block"
      />

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6 text-center lg:text-left"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E8C4A0]/40 bg-[#FAF6F0]/10 px-4 py-1.5 text-[11px] font-medium tracking-[0.2em] uppercase text-[#F3D8BA] backdrop-blur-md">
              <Sparkles className="h-3.5 w-3.5 text-[#E8C4A0]" />
              {displayGreetingName
                ? `Welcome back, ${displayGreetingName}`
                : content.heroBadge}
            </div>

            <h1 className="font-display text-4xl font-medium tracking-tight leading-[1.06] text-[#FAF6F0] sm:text-6xl lg:text-7xl">
              {content.heroTitleStart}{" "}
              <span className="font-accent italic font-normal text-[#F0D1AE]">
                {content.heroTitleAccent}
              </span>{" "}
              {content.heroTitleEnd}
            </h1>

            <p className="mx-auto lg:mx-0 max-w-xl text-sm leading-relaxed text-[#FAF6F0]/82 sm:text-lg">
              {content.heroSubtitle}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
              <Button
                asChild
                size="lg"
                className="w-full sm:w-auto bg-gradient-to-r from-[#C08457] to-[#D9A67A] text-[#14100D] font-semibold hover:brightness-110 shadow-lg"
              >
                <Link href="/shop">
                  {content.heroPrimaryCta}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="w-full sm:w-auto border-[#E8C4A0]/45 bg-[#FAF6F0]/5 text-[#FAF6F0] backdrop-blur-sm hover:bg-[#FAF6F0]/15 hover:text-white"
              >
                <Link href="/custom-order">{content.heroSecondaryCta}</Link>
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 pt-4 text-[11px] uppercase tracking-[0.18em] text-[#E8C4A0]/85">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" />
                {content.heroHighlight1}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle className="h-3.5 w-3.5" />
                {content.heroHighlight2}
              </span>
              <span>{content.heroHighlight3}</span>
            </div>
          </motion.div>

          {/* Right: Real Uploaded Brand Seal Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center"
          >
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -inset-5 rounded-full bg-gradient-to-tr from-[#C08457]/45 via-[#E8C4A0]/25 to-transparent blur-2xl"
              />
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="relative h-64 w-64 sm:h-80 sm:w-80 lg:h-[360px] lg:w-[360px] overflow-hidden rounded-full border-2 border-[#E8C4A0]/65 bg-[#FAF6F0] p-1 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.65)]"
              >
                <div className="relative h-full w-full overflow-hidden rounded-full">
                  <Image
                    src="/logo.jpg"
                    alt="Beautiful Crochets — Crafted Beyond the Ordinary"
                    fill
                    priority
                    className="object-cover"
                  />
                </div>
              </motion.div>

              {/* Floating subtle luxury pill */}
              <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-[#E8C4A0]/45 bg-[#1D1713]/85 px-5 py-2 text-[11px] font-medium tracking-[0.18em] uppercase text-[#F3D8BA] backdrop-blur-md shadow-xl">
                Handmade Heirloom Studio
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
