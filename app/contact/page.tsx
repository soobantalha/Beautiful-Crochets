"use client";

import React, { useState } from "react";
import { Mail, MessageCircle, Send, CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { contactSchema } from "@/lib/validators";
import { BRAND } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (values: ContactValues) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to send message");

      setSubmitted(true);
      reset();
      toast.success("Message received! Our studio will reply shortly.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not send message"
      );
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          Studio Concierge
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium sm:text-5xl">
          Write to Our Atelier
        </h1>
        <p className="mt-4 text-base text-[var(--muted)]">
          Questions about sizing, yarn allergies, gifting, or order tracking?
          Leave a note below and we will respond within one studio day.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center shadow-luxury">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h2 className="mt-4 font-display text-2xl font-medium">
                Note Delivered
              </h2>
              <p className="mt-2 text-sm text-[var(--muted)]">
                Thank you for reaching out to Beautiful Crochets. We will reply
                to your inbox soon.
              </p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => setSubmitted(false)}
              >
                Send Another Note
              </Button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 space-y-5 shadow-luxury"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Your Name</Label>
                  <Input
                    id="contact-name"
                    placeholder="Ayesha Khan"
                    {...register("name")}
                  />
                  {errors.name && (
                    <p className="text-xs text-[var(--error)]">
                      {errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Email Address</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-[var(--error)]">
                      {errors.email.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-subject">Subject</Label>
                <Input
                  id="contact-subject"
                  placeholder="Sizing question or gifting inquiry"
                  {...register("subject")}
                />
                {errors.subject && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.subject.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="contact-body">Message</Label>
                <Textarea
                  id="contact-body"
                  rows={5}
                  placeholder="Share how we can help..."
                  {...register("body")}
                />
                {errors.body && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.body.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                <Send className="h-4 w-4" />
                {isSubmitting ? "Sending..." : "Send Message"}
              </Button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
              <Mail className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl font-medium">Direct Email</h3>
            <p className="text-sm text-[var(--muted)]">
              For wholesale, press, or wedding commissions:
            </p>
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="block text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              {BRAND.supportEmail}
            </a>
          </div>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
              <MessageCircle className="h-5 w-5" />
            </div>
            <h3 className="font-display text-xl font-medium">
              Instagram Studio DM
            </h3>
            <p className="text-sm text-[var(--muted)]">
              For order chats, color choices, and custom crochet requests, message us directly on Instagram.
            </p>
            <a
              href={BRAND.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              DM {BRAND.instagramHandle} →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
