"use client";

import { Sparkles, X } from "lucide-react";
import { useState } from "react";

export function AnnouncementBar({ text }: { text: string }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed || !text) return null;

  return (
    <div className="relative z-50 bg-[#2A211B] px-4 py-2 text-center text-xs tracking-wide text-[#FAF6F0] dark:bg-[#1D1713] dark:border-b dark:border-[var(--border-warm)]">
      <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 pr-6">
        <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#E8C4A0]" />
        <span className="truncate font-medium">{text}</span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss announcement"
        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#E8C4A0]/80 hover:text-white transition-colors cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
