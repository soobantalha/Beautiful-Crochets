"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Banknote,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";
import { shippingAddressSchema } from "@/lib/validators";
import { useCartStore } from "@/stores/cartStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { formatPrice, cn } from "@/lib/utils";
import type { PaymentMethod, SiteSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

type AddressValues = z.infer<typeof shippingAddressSchema>;

export function CheckoutClient({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const { user, profile, loading, signIn, getIdToken } = useAuth();
  const { items, clearCart } = useCartStore();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const defaultAddr = profile?.addresses?.[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressValues>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: profile?.name || "",
      phone: profile?.phone || "",
      line1: "",
      line2: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
    },
  });

  useEffect(() => {
    if (profile) {
      reset({
        fullName: defaultAddr?.fullName || profile.name || "",
        phone: defaultAddr?.phone || profile.phone || "",
        line1: defaultAddr?.line1 || "",
        line2: defaultAddr?.line2 || "",
        city: defaultAddr?.city || "",
        state: defaultAddr?.state || "",
        country: defaultAddr?.country || "",
        postalCode: defaultAddr?.postalCode || "",
      });
    }
  }, [profile, defaultAddr, reset]);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const shipping =
    subtotal >= settings.freeShippingThreshold || subtotal === 0
      ? 0
      : settings.shippingFee;
  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 text-center">
        <div className="mx-auto h-10 w-48 rounded-full skeleton-warm" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 shadow-luxury space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--accent)]/30 text-[var(--primary)]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-medium">
            Sign In to Complete Checkout
          </h1>
          <p className="text-sm text-[var(--muted)]">
            We use one-tap Google Sign-In so you can track your handmade order
            timeline and manage delivery addresses securely.
          </p>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={signIn}
            className="w-full"
          >
            Continue with Google
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 shadow-luxury space-y-5">
          <ShoppingBag className="mx-auto h-10 w-10 text-[var(--primary)]" />
          <h1 className="font-display text-3xl font-medium">
            Your Atelier Bag is Empty
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Add a handcrafted crochet piece before proceeding to checkout.
          </p>
          <Button asChild variant="primary" size="lg">
            <Link href="/shop">Browse the Collection</Link>
          </Button>
        </div>
      </div>
    );
  }

  const onSubmit = async (shippingAddress: AddressValues) => {
    setSubmitting(true);
    try {
      const token = await getIdToken();
      if (!token) {
        await signIn();
        setSubmitting(false);
        return;
      }

      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          shippingAddress,
          paymentMethod,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order placement failed");

      clearCart();
      toast.success("Order placed! Thank you for supporting handmade craft.");
      router.push(`/thank-you/${data.order.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not place order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stripeOn =
    settings.stripeEnabled || settings.paymentMethodEnabled === "stripe";
  const razorpayOn =
    settings.razorpayEnabled || settings.paymentMethodEnabled === "razorpay";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          Atelier Checkout
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium">
          Finalize Your Order
        </h1>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="font-display text-2xl font-medium">
              Shipping Destination
            </h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Recipient Full Name</Label>
                <Input id="fullName" {...register("fullName")} />
                {errors.fullName && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.fullName.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" {...register("phone")} />
                {errors.phone && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="line1">Street Address</Label>
              <Input
                id="line1"
                placeholder="Apartment, street, building"
                {...register("line1")}
              />
              {errors.line1 && (
                <p className="text-xs text-[var(--error)]">
                  {errors.line1.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="line2">Landmark / Suite (Optional)</Label>
              <Input id="line2" {...register("line2")} />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="city">City</Label>
                <Input id="city" {...register("city")} />
                {errors.city && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.city.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="state">State / Province</Label>
                <Input id="state" {...register("state")} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="country">Country</Label>
                <Input id="country" {...register("country")} />
                {errors.country && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.country.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="postalCode">Postal / ZIP Code</Label>
                <Input id="postalCode" {...register("postalCode")} />
                {errors.postalCode && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.postalCode.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-display text-2xl font-medium">
              Payment Preference
            </h2>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                  paymentMethod === "cod"
                    ? "border-[#C08457] bg-[#C08457]/10 ring-1 ring-[#C08457]"
                    : "border-[var(--border-warm)]"
                )}
              >
                <div className="flex items-center gap-3">
                  <Banknote className="h-5 w-5 text-[var(--primary)]" />
                  <div>
                    <p className="text-sm font-semibold">
                      Cash on Delivery (COD)
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Pay in cash upon parcel arrival. Zero card fees.
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800">
                  Default
                </span>
              </button>

              {stripeOn && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("stripe")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    paymentMethod === "stripe"
                      ? "border-[#C08457] bg-[#C08457]/10 ring-1 ring-[#C08457]"
                      : "border-[var(--border-warm)]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-[var(--primary)]" />
                    <div>
                      <p className="text-sm font-semibold">
                        Card Payment (Stripe)
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        Enabled in studio settings.
                      </p>
                    </div>
                  </div>
                </button>
              )}

              {razorpayOn && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={cn(
                    "flex w-full items-center justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer",
                    paymentMethod === "razorpay"
                      ? "border-[#C08457] bg-[#C08457]/10 ring-1 ring-[#C08457]"
                      : "border-[var(--border-warm)]"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-[var(--primary)]" />
                    <div>
                      <p className="text-sm font-semibold">Razorpay</p>
                      <p className="text-xs text-[var(--muted)]">
                        Enabled in studio settings.
                      </p>
                    </div>
                  </div>
                </button>
              )}
            </div>

            <div className="space-y-1.5 pt-2">
              <Label htmlFor="order-notes">
                Gift Note or Delivery Instructions (Optional)
              </Label>
              <Textarea
                id="order-notes"
                rows={3}
                placeholder="Include a handwritten note on our linen card..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-luxury space-y-6">
            <h2 className="font-display text-2xl font-medium">Order Summary</h2>

            <ul className="space-y-4 divide-y divide-[var(--border-warm)]">
              {items.map((item) => (
                <li
                  key={item.productId}
                  className="flex items-center gap-4 pt-4 first:pt-0"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-[var(--accent)]/20">
                    <Image
                      src={item.image || "/products/sample-tote/main.svg"}
                      alt={item.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate font-display text-sm font-medium">
                      {item.title}
                    </p>
                    <p className="text-xs text-[var(--muted)]">
                      Qty: {item.qty}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 border-t border-[var(--border-warm)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Studio Shipping</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-[var(--success)] font-medium">
                      Complimentary
                    </span>
                  ) : (
                    formatPrice(shipping)
                  )}
                </span>
              </div>
              <div className="flex justify-between border-t border-[var(--border-warm)] pt-3 font-display text-xl font-semibold">
                <span>Total</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={submitting}
              className="w-full"
            >
              <Sparkles className="h-4 w-4" />
              {submitting ? "Confirming Order..." : "Place Order"}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-[var(--muted)]">
              <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
              <span>Authenticated via Google · Linen Gift Wrap Included</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
