"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Lock,
  MessageCircle,
  Ruler,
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
import { formatPrice } from "@/lib/utils";
import type { SiteSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

type AddressValues = z.infer<typeof shippingAddressSchema>;

export function CheckoutClient({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const { user, profile, loading, signIn, getIdToken } = useAuth();
  const { items, clearCart } = useCartStore();

  const [notes, setNotes] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [includeMeasurements, setIncludeMeasurements] = useState(false);
  const [measurements, setMeasurements] = useState({
    wristOrHand: "",
    bustOrChest: "",
    waistOrHip: "",
    lengthOrHeight: "",
    sleeveOrShoulder: "",
    otherMeasurements: "",
  });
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

  const subtotal = items.reduce(
    (sum, item) => sum + (item.price || 0) * item.qty,
    0
  );
  const hasUnpriced = items.some((i) => !i.price || i.price <= 0);
  const shipping =
    hasUnpriced ||
    settings.freeShippingThreshold <= 0 ||
    subtotal >= settings.freeShippingThreshold ||
    subtotal === 0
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
            Sign In to Book Your Order
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Sign in with Google so your order ID is saved to your profile and
            you can track live review & acceptance updates.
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
            Add a handcrafted crochet piece before booking an order.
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
          instagramHandle,
          measurements: includeMeasurements ? measurements : undefined,
          paymentMethod: "review_instagram",
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order booking failed");

      clearCart();
      toast.success("Order booked for review!");
      router.push(`/thank-you/${data.order.id}`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not book order"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          Atelier Order Booking
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium">
          Book Your Order for Review
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[var(--muted)]">
          No upfront online payment or card required. Once our studio reviews
          and accepts your booking, we connect directly with you on Instagram DM
          to finalize pricing, customization, and delivery.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="grid grid-cols-1 gap-10 lg:grid-cols-12"
      >
        {/* Left: Contact & Shipping */}
        <div className="lg:col-span-7 space-y-8">
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-5">
            <h2 className="font-display text-2xl font-medium">
              Contact & Delivery Details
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
                <Label htmlFor="phone">Phone Number * (+91)</Label>
                <Input
                  id="phone"
                  placeholder="+91 98765 43210"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="text-xs text-[var(--error)]">
                    {errors.phone.message}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 px-4 py-3 text-xs text-[var(--muted)] flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0 text-[var(--primary)]" />
              <span>
                Signed in email: <strong className="text-[var(--text)]">{user.email}</strong>. Share your Instagram handle below so we can DM you right after review.
              </span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="igHandle">Instagram Handle (For Order Chat)</Label>
              <Input
                id="igHandle"
                placeholder="@yourinstagram"
                value={instagramHandle}
                onChange={(e) => setInstagramHandle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="line1">Street Address</Label>
              <Input
                id="line1"
                placeholder="House / apartment, street, area"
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

          {/* Optional Hand / Body / Custom Measurements */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Ruler className="h-5 w-5 text-[var(--primary)]" />
                <div>
                  <h2 className="font-display text-xl font-medium">
                    Hand & Custom Measurements
                  </h2>
                  <p className="text-xs text-[var(--muted)]">
                    Optional — add hand/wrist, clothing, or custom dimensions
                    for made-to-fit pieces.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant={includeMeasurements ? "primary" : "outline"}
                onClick={() => setIncludeMeasurements((v) => !v)}
              >
                {includeMeasurements ? "Added" : "+ Add Sizes"}
              </Button>
            </div>

            {includeMeasurements && (
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="m-hand">Wrist / Hand Measure</Label>
                  <Input
                    id="m-hand"
                    placeholder="e.g. 6.5 in wrist / 7 in palm"
                    value={measurements.wristOrHand}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        wristOrHand: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-bust">Bust / Chest</Label>
                  <Input
                    id="m-bust"
                    placeholder="e.g. 34 in / 86 cm"
                    value={measurements.bustOrChest}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        bustOrChest: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-waist">Waist / Hip</Label>
                  <Input
                    id="m-waist"
                    placeholder="e.g. 28 in waist"
                    value={measurements.waistOrHip}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        waistOrHip: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-len">Length / Height</Label>
                  <Input
                    id="m-len"
                    placeholder="e.g. 22 in length"
                    value={measurements.lengthOrHeight}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        lengthOrHeight: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="m-sleeve">Sleeve / Shoulder</Label>
                  <Input
                    id="m-sleeve"
                    placeholder="e.g. 21 in sleeve"
                    value={measurements.sleeveOrShoulder}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        sleeveOrShoulder: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="m-other">Other Measurements / Fit Notes</Label>
                  <Textarea
                    id="m-other"
                    rows={2}
                    placeholder="Strap length, bag width, baby head circumference, or any custom measurement..."
                    value={measurements.otherMeasurements}
                    onChange={(e) =>
                      setMeasurements({
                        ...measurements,
                        otherMeasurements: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>

          {/* Direct In-App Message to Owner */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm space-y-4">
            <h2 className="font-display text-2xl font-medium">
              Personal Message to the Owner
            </h2>
            <div className="rounded-2xl border border-[#C08457]/35 bg-[#C08457]/10 p-4 text-xs leading-relaxed text-[var(--text)]">
              <strong>Atelier Review & Notes</strong> Your order enters{" "}
              <em>In Review</em> immediately. Your personal message goes
              directly to the owner inside the web app, and we can reach out via
              your phone number or Instagram DM.
            </div>

            <div className="space-y-1.5 pt-1">
              <Label htmlFor="order-notes">
                Write a Personal Message, Color Requests, or Gift Note
              </Label>
              <Textarea
                id="order-notes"
                rows={4}
                placeholder="Tell the owner anything special about your order, preferred colors, or gifting date..."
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
                  <span className="text-xs font-semibold">
                    {item.price ? formatPrice(item.price * item.qty) : "On Request"}
                  </span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 border-t border-[var(--border-warm)] pt-4 text-sm">
              <div className="flex justify-between text-[var(--muted)]">
                <span>Estimated Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--muted)]">
                <span>Estimated Shipping</span>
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
              <div className="flex justify-between border-t border-[var(--border-warm)] pt-3 font-display text-lg font-semibold">
                <span>Estimated Total</span>
                <span>
                  {hasUnpriced ? "Confirm on Instagram" : formatPrice(total)}
                </span>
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
              {submitting ? "Booking Order..." : "Book Order for Review"}
            </Button>

            <div className="flex items-center justify-center gap-2 text-xs text-[var(--muted)]">
              <ShieldCheck className="h-4 w-4 text-[var(--primary)]" />
              <span>No Upfront Payment · Instagram DM Confirmation</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
