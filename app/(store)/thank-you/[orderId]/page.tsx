"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Package, Sparkles } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order } from "@/types";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

export default function ThankYouPage() {
  const params = useParams<{ orderId: string }>();
  const { user, getIdToken } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user || !params.orderId) {
        setLoading(false);
        return;
      }
      try {
        const token = await getIdToken();
        const res = await fetch(`/api/orders/${params.orderId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (active) setOrder(data.order);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [user, params.orderId, getIdToken]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 sm:p-12 shadow-luxury text-center space-y-6">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-display text-4xl font-medium">
            Thank You for Choosing Handmade
          </h1>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Your parcel is queued in our studio. Every piece is inspected,
            steamed, and wrapped in breathable linen before dispatch.
          </p>
        </div>

        {loading ? (
          <div className="h-32 rounded-2xl skeleton-warm" />
        ) : order ? (
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-6 text-left space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-warm)] pb-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
                  Order Reference
                </p>
                <p className="font-display text-xl font-semibold">
                  {order.orderNumber}
                </p>
              </div>
              <Badge variant="caramel">{order.status.toUpperCase()}</Badge>
            </div>

            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between gap-4"
                >
                  <span>
                    {item.qty} × {item.title}
                  </span>
                  <span className="font-medium">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-3 text-sm font-semibold">
              <span>Total ({order.paymentMethod.toUpperCase()})</span>
              <span className="font-display text-xl">
                {formatPrice(order.total)}
              </span>
            </div>

            <div className="text-xs text-[var(--muted)] pt-1">
              Placed on {formatDateTime(order.createdAt)} · Shipping to{" "}
              {order.shippingAddress.fullName}, {order.shippingAddress.city}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-6 text-sm text-[var(--muted)]">
            <Package className="mx-auto mb-2 h-6 w-6 text-[var(--primary)]" />
            Order ID: <span className="font-mono">{params.orderId}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Button asChild variant="primary">
            <Link href="/account">
              <Sparkles className="h-4 w-4" />
              Track in My Account
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/shop">Continue Browsing</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
