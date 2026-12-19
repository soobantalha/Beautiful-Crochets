import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  variant?: "default" | "outline" | "caramel" | "success" | "error";
}) {
  const variants = {
    default:
      "bg-[var(--accent)]/35 text-[var(--text)] border border-[var(--border-warm)]",
    outline:
      "border border-[var(--border-warm)] text-[var(--muted)] bg-transparent",
    caramel:
      "bg-[#C08457] text-white border border-transparent dark:bg-[#D9A67A] dark:text-[#14100D]",
    success:
      "bg-emerald-100 text-emerald-900 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
    error:
      "bg-rose-100 text-rose-900 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-medium tracking-wide",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-luxury",
        className
      )}
      {...props}
    />
  );
}

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl skeleton-warm", className)}
      {...props}
    />
  );
}
