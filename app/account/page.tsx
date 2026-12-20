"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ExternalLink,
  MapPin,
  Package,
  Plus,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order, ShippingAddress } from "@/types";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDate, formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";

const TIMELINE_STEPS = [
  "in_review",
  "accepted",
  "processing",
  "shipped",
  "delivered",
];

export default function AccountPage() {
  const { user, profile, loading, signIn, getIdToken, refreshProfile } =
    useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [newAddress, setNewAddress] = useState<ShippingAddress>({
    fullName: "",
    phone: "",
    line1: "",
    city: "",
    country: "",
    postalCode: "",
  });
  const [addingAddress, setAddingAddress] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name || "");
      setPhone(profile.phone || "");
    }
  }, [profile]);

  useEffect(() => {
    let active = true;
    async function fetchOrders() {
      if (!user) {
        setLoadingOrders(false);
        return;
      }
      try {
        const token = await getIdToken();
        const res = await fetch("/api/account/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (active) setOrders(data.orders || []);
        }
      } finally {
        if (active) setLoadingOrders(false);
      }
    }
    fetchOrders();
    return () => {
      active = false;
    };
  }, [user, getIdToken]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16">
        <div className="h-48 rounded-3xl skeleton-warm" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 shadow-luxury space-y-5">
          <UserIcon className="mx-auto h-10 w-10 text-[var(--primary)]" />
          <h1 className="font-display text-3xl font-medium">
            Your Atelier Account
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Sign in with Google to view your booked orders, review & acceptance
            status, and saved shipping addresses.
          </p>
          <Button variant="primary" size="lg" onClick={signIn} className="w-full">
            Sign In with Google
          </Button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, phone }),
      });
      if (!res.ok) throw new Error("Failed to save profile");
      await refreshProfile();
      toast.success("Profile updated.");
    } catch {
      toast.error("Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const token = await getIdToken();
      const updated = [
        ...(profile?.addresses || []),
        { ...newAddress, id: crypto.randomUUID() },
      ];
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ addresses: updated }),
      });
      if (!res.ok) throw new Error("Failed to save address");
      await refreshProfile();
      setNewAddress({
        fullName: "",
        phone: "",
        line1: "",
        city: "",
        country: "",
        postalCode: "",
      });
      setAddingAddress(false);
      toast.success("Address saved.");
    } catch {
      toast.error("Could not save address.");
    }
  };

  const handleDeleteAddress = async (idx: number) => {
    try {
      const token = await getIdToken();
      const updated = (profile?.addresses || []).filter((_, i) => i !== idx);
      await fetch("/api/account/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ addresses: updated }),
      });
      await refreshProfile();
      toast.success("Address removed.");
    } catch {
      toast.error("Could not remove address.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-warm)] pb-8 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          {user.photoURL ? (
            <img
              src={user.photoURL}
              alt={profile?.name || "Profile"}
              className="h-16 w-16 rounded-full border border-[var(--border-warm)] object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--primary)] text-white text-xl font-display">
              {(profile?.name || "B")[0]}
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
              Patron Profile
            </p>
            <h1 className="font-display text-3xl font-medium">
              {profile?.name || user.displayName || "Welcome"}
            </h1>
            <p className="text-sm text-[var(--muted)]">{user.email}</p>
          </div>
        </div>
        <Button asChild variant="outline">
          <Link href="/shop">Explore New Pieces</Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Profile & Addresses */}
        <div className="lg:col-span-5 space-y-8">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4 shadow-sm"
          >
            <h2 className="font-display text-xl font-medium">
              Personal Details
            </h2>
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-phone">Phone Number</Label>
              <Input
                id="prof-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98765 43210"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={savingProfile}
            >
              {savingProfile ? "Saving..." : "Update Profile"}
            </Button>
          </form>

          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">
                Saved Addresses
              </h2>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAddingAddress((a) => !a)}
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </Button>
            </div>

            {addingAddress && (
              <form
                onSubmit={handleAddAddress}
                className="space-y-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4"
              >
                <Input
                  required
                  placeholder="Full Name"
                  value={newAddress.fullName}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, fullName: e.target.value })
                  }
                />
                <Input
                  required
                  placeholder="Phone (+91 ...)"
                  value={newAddress.phone}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, phone: e.target.value })
                  }
                />
                <Input
                  required
                  placeholder="Street Address"
                  value={newAddress.line1}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, line1: e.target.value })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    required
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) =>
                      setNewAddress({ ...newAddress, city: e.target.value })
                    }
                  />
                  <Input
                    required
                    placeholder="Postal Code"
                    value={newAddress.postalCode}
                    onChange={(e) =>
                      setNewAddress({
                        ...newAddress,
                        postalCode: e.target.value,
                      })
                    }
                  />
                </div>
                <Input
                  required
                  placeholder="Country"
                  value={newAddress.country}
                  onChange={(e) =>
                    setNewAddress({ ...newAddress, country: e.target.value })
                  }
                />
                <Button type="submit" variant="primary" size="sm" className="w-full">
                  Save Address
                </Button>
              </form>
            )}

            {(!profile?.addresses || profile.addresses.length === 0) &&
            !addingAddress ? (
              <p className="text-sm text-[var(--muted)]">
                No saved shipping addresses yet.
              </p>
            ) : (
              <div className="space-y-3">
                {profile?.addresses?.map((addr, idx) => (
                  <div
                    key={addr.id || idx}
                    className="flex items-start justify-between gap-3 rounded-2xl border border-[var(--border-warm)] p-3.5 text-xs"
                  >
                    <div className="flex gap-2.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[var(--primary)] mt-0.5" />
                      <div>
                        <p className="font-semibold text-[var(--text)]">
                          {addr.fullName}
                        </p>
                        <p className="text-[var(--muted)]">{addr.line1}</p>
                        <p className="text-[var(--muted)]">
                          {addr.city}, {addr.postalCode}, {addr.country}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(idx)}
                      aria-label="Remove address"
                      className="text-[var(--muted)] hover:text-[var(--error)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Order History */}
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-2xl font-medium">Booked Orders</h2>

          {loadingOrders ? (
            <div className="space-y-4">
              <div className="h-36 rounded-3xl skeleton-warm" />
              <div className="h-36 rounded-3xl skeleton-warm" />
            </div>
          ) : orders.length === 0 ? (
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center shadow-sm">
              <Package className="mx-auto h-8 w-8 text-[var(--primary)]" />
              <p className="mt-3 font-display text-xl font-medium">
                No orders yet
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Your booked orders and live review status will appear here.
              </p>
              <Button asChild variant="primary" className="mt-5">
                <Link href="/shop">Shop Now</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const meta =
                  ORDER_STATUS_META[order.status] || ORDER_STATUS_META.in_review;
                const activeStep = TIMELINE_STEPS.indexOf(order.status);
                const isDeclined =
                  order.status === "declined" || order.status === "cancelled";

                return (
                  <div
                    key={order.id}
                    className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-4">
                      <div>
                        <p className="font-display text-lg font-semibold">
                          {order.orderNumber}
                        </p>
                        <p className="text-xs text-[var(--muted)]">
                          Booked {formatDate(order.createdAt)} · Phone:{" "}
                          {order.shippingAddress?.phone}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={meta.badgeClass}>{meta.label}</Badge>
                        <span className="font-display text-lg font-semibold">
                          {order.hasUnpricedItems ? "On Request" : formatPrice(order.total)}
                        </span>
                      </div>
                    </div>

                    {!isDeclined ? (
                      <div className="grid grid-cols-5 gap-2 pt-1">
                        {TIMELINE_STEPS.map((step, idx) => {
                          const done = idx <= activeStep;
                          return (
                            <div key={step} className="space-y-1.5">
                              <div
                                className={cn(
                                  "h-1.5 rounded-full transition-colors",
                                  done
                                    ? "bg-[#C08457]"
                                    : "bg-[var(--border-warm)]"
                                )}
                              />
                              <p
                                className={cn(
                                  "flex items-center gap-1 text-[10px] sm:text-[11px] capitalize",
                                  done
                                    ? "font-semibold text-[var(--text)]"
                                    : "text-[var(--muted)]"
                                )}
                              >
                                {done && (
                                  <CheckCircle2 className="h-3 w-3 shrink-0 text-[#C08457]" />
                                )}
                                {step === "in_review"
                                  ? "In Review"
                                  : step === "processing"
                                    ? "Processing"
                                    : step}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    ) : order.declineReason ? (
                      <p className="text-xs text-rose-700 dark:text-rose-300">
                        Studio note: {order.declineReason}
                      </p>
                    ) : null}

                    <div className="space-y-1.5 text-sm">
                      {order.items.map((item) => (
                        <div
                          key={item.productId}
                          className="flex justify-between text-[var(--muted)]"
                        >
                          <span>
                            {item.qty} × {item.title}
                          </span>
                          <span>
                            {item.price ? formatPrice(item.price * item.qty) : "On Request"}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[var(--border-warm)]">
                      {order.trackingNumber ? (
                        <p className="text-xs font-medium text-[var(--primary)]">
                          Tracking #: {order.trackingNumber}
                        </p>
                      ) : (
                        <span className="text-xs text-[var(--muted)]">
                          {meta.description}
                        </span>
                      )}
                      <Link
                        href={`/thank-you/${order.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline shrink-0 ml-3"
                      >
                        Live Status
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
