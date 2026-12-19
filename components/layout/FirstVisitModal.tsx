"use client";

import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/primitives";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";

const DISMISSED_KEY = "bc_first_visit_dismissed";

export function FirstVisitModal() {
  const { user, guestName, setGuestName } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    if (user || guestName) return;
    const dismissed = localStorage.getItem(DISMISSED_KEY);
    if (dismissed) return;

    const timer = setTimeout(() => {
      setOpen(true);
    }, 1800);

    return () => clearTimeout(timer);
  }, [user, guestName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      setGuestName(name.trim());
    }
    localStorage.setItem(DISMISSED_KEY, "1");
    setOpen(false);
  };

  const handleSkip = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => (!v ? handleSkip() : setOpen(v))}>
      <DialogContent className="max-w-md border-[var(--border-warm)] bg-[var(--surface)]">
        <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]/35 text-[var(--primary)]">
          <Sparkles className="h-5 w-5" />
        </div>
        <DialogTitle className="font-display text-2xl font-medium">
          Welcome to Beautiful Crochets
        </DialogTitle>
        <DialogDescription className="mt-2 text-sm text-[var(--muted)]">
          What should we call you while you browse? This is just for a warm
          personal greeting — no account required.
        </DialogDescription>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            placeholder="Your first name (e.g. Sophia)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <div className="flex items-center gap-3">
            <Button type="submit" variant="primary" className="flex-1">
              Continue Browsing
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleSkip}
              className="text-xs"
            >
              Skip
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
