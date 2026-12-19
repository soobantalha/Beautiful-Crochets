import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
        404 · Page Not Found
      </p>
      <h1 className="mt-3 font-display text-5xl font-medium">
        This Thread Leads Elsewhere
      </h1>
      <p className="mt-3 max-w-md text-sm text-[var(--muted)]">
        The piece or page you are looking for may have been archived or moved.
      </p>
      <div className="mt-7 flex gap-3">
        <Button asChild variant="primary">
          <Link href="/shop">Browse the Collection</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
