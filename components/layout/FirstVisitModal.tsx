"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/primitives";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";

export function FirstVisitModal() {
  const { user, guestName, setGuestIdentity, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (user || guestName) {
      setOpen(false);
      return;
    }
    setOpen(true);
  }, [loading, user, guestName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = name.trim();
    if (cleaned.length < 2) {
      setError("Please enter your name (at least 2 characters) to continue.");
      return;
    }
    setError("");
    const id = setGuestIdentity(cleaned);
    setOpen(false);
    toast.success(`Welcome, ${cleaned}! Your Atelier ID: ${id}`);
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="max-w-md border-[#C08457]/35 bg-[var(--surface)]/98 backdrop-blur-xl [&>button]:hidden"
        onPointerDownOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-4 h-20 w-20 overflow-hidden rounded-full border-2 border-[#C08457]/55 bg-[#FAF6F0] shadow-md">
            <Image
              src="/logo.jpg"
              alt="Beautiful Crochets"
              fill
              className="object-cover"
            />
          </div>
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/30 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            <Sparkles className="h-3.5 w-3.5" />
            Welcome to the Atelier
          </div>
          <DialogTitle className="font-display text-2xl font-medium">
            Before You Enter
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm text-[var(--muted)]">
            Please enter your name so we can assign your unique Atelier Visitor
            ID and personalize your handmade crochet experience.
          </DialogDescription>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="mandatory-visitor-name">Your Full Name *</Label>
            <Input
              id="mandatory-visitor-name"
              placeholder="e.g. Ayesha Khan"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError("");
              }}
              required
              minLength={2}
              autoFocus
            />
            {error && <p className="text-xs text-[var(--error)]">{error}</p>}
          </div>
          <Button type="submit" variant="primary" size="lg" className="w-full">
            Enter Beautiful Crochets
          </Button>
          <p className="text-center text-[11px] text-[var(--muted)]">
            Required once per browser · Generates your unique Atelier ID
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
