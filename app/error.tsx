"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
        Atelier Pause
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium">
        A Dropped Stitch
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--muted)]">
        {error.message || "Something unexpected occurred while loading this page."}
      </p>
      <div className="mt-6 flex gap-3">
        <Button variant="primary" onClick={reset}>
          Try Again
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
