"use client";

import React, { useState } from "react";
import { Check, CheckCircle2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  CUSTOM_ORDER_COLORS,
  CUSTOM_ORDER_TYPES,
} from "@/lib/constants";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export default function CustomOrderPage() {
  const { user, profile, getIdToken } = useAuth();

  const [name, setName] = useState(profile?.name || "");
  const [email, setEmail] = useState(profile?.email || user?.email || "");
  const [phone, setPhone] = useState(profile?.phone || "");
  const [productType, setProductType] = useState(CUSTOM_ORDER_TYPES[0]);
  const [colors, setColors] = useState<string[]>(["Warm Cream", "Caramel"]);
  const [size, setSize] = useState("");
  const [deadline, setDeadline] = useState("");
  const [budget, setBudget] = useState("₹2,500 – ₹5,000");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const toggleColor = (colorName: string) => {
    setColors((prev) =>
      prev.includes(colorName)
        ? prev.filter((c) => c !== colorName)
        : [...prev, colorName]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (colors.length === 0) {
      toast.error("Please choose at least one yarn color.");
      return;
    }
    setSubmitting(true);
    try {
      const token = await getIdToken().catch(() => null);
      const res = await fetch("/api/custom-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name || profile?.name || "",
          email: email || user?.email || "",
          phone,
          productType,
          colors,
          size,
          deadline,
          budget,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit request");

      setSubmitted(true);
      toast.success("Custom commission submitted! We'll message you shortly.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit commission"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/30 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          Bespoke Atelier
        </span>
        <h1 className="mt-4 font-display text-4xl font-medium sm:text-5xl">
          Commission a Custom Piece
        </h1>
        <p className="mt-3 text-base text-[var(--muted)]">
          Select your silhouette, organic yarn palette, sizing, and WhatsApp
          number. Our makers will review your request and coordinate directly.
        </p>
      </div>

      {submitted ? (
        <div className="mt-12 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-12 text-center shadow-luxury">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="mt-5 font-display text-3xl font-medium">
            Commission Request Booked for Review
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[var(--muted)]">
            Our lead crochet artisan is reviewing your color selection and
            timeline. Expect a WhatsApp or email message within 48 hours.
          </p>
          <Button
            variant="primary"
            className="mt-7"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Request
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-12 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-10 space-y-8 shadow-luxury"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="co-name">Your Name</Label>
              <Input
                id="co-name"
                required
                placeholder="e.g. Zara Siddiqui"
                value={name || profile?.name || ""}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-email">Email Address</Label>
              <Input
                id="co-email"
                type="email"
                required
                placeholder="you@example.com"
                value={email || user?.email || ""}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-phone">WhatsApp / Phone</Label>
              <Input
                id="co-phone"
                required
                placeholder="+92 300 1234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="co-type">What Would You Like Crafted?</Label>
            <select
              id="co-type"
              value={productType}
              onChange={(e) => setProductType(e.target.value)}
              className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
            >
              {CUSTOM_ORDER_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>Select Yarn Color Palette</Label>
              <span className="text-xs text-[var(--muted)]">
                {colors.length} selected
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {CUSTOM_ORDER_COLORS.map((c) => {
                const selected = colors.includes(c.name);
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => toggleColor(c.name)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-2xl border p-2.5 text-left text-xs font-medium transition-all cursor-pointer",
                      selected
                        ? "border-[#C08457] bg-[#C08457]/10 ring-1 ring-[#C08457]"
                        : "border-[var(--border-warm)] hover:border-[var(--primary)]"
                    )}
                  >
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    >
                      {selected && (
                        <Check
                          className={cn(
                            "h-3.5 w-3.5",
                            c.name === "Warm Cream" || c.name === "Oatmeal"
                              ? "text-[#2A211B]"
                              : "text-white"
                          )}
                        />
                      )}
                    </span>
                    <span className="truncate">{c.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="co-size">Size / Dimensions</Label>
              <Input
                id="co-size"
                required
                placeholder="e.g. Medium / 50x70 in"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-deadline">Desired Delivery Date</Label>
              <Input
                id="co-deadline"
                required
                placeholder="e.g. In 3 weeks / Oct 15"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="co-budget">Estimated Budget</Label>
              <Input
                id="co-budget"
                required
                placeholder="₹3,500"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="co-notes">Design Notes & Inspiration</Label>
            <Textarea
              id="co-notes"
              required
              rows={5}
              placeholder="Describe stitch textures (waffle, granny square, lace), monogramming, button preferences, or gifting details..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full"
          >
            {submitting
              ? "Submitting Commission..."
              : "Submit Custom Order Request"}
          </Button>
        </form>
      )}
    </div>
  );
}
