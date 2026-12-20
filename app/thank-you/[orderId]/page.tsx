"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  Copy,
  MessageCircle,
  Package,
  RefreshCw,
  Sparkles,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order } from "@/types";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDateTime, formatPrice, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

const STATUS_FLOW = ["in_review", "accepted", "processing", "shipped", "delivered"];

export default function ThankYouPage() {
  const params = useParams<{ orderId: string }>();
  const { user, getIdToken } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOrder = async () => {
    if (!user || !params.orderId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/orders/${params.orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, params.orderId]);

  const statusMeta = order
    ? ORDER_STATUS_META[order.status] || ORDER_STATUS_META.in_review
    : ORDER_STATUS_META.in_review;

  const isDeclined =
    order?.status === "declined" || order?.status === "cancelled";
  const currentStep = order ? STATUS_FLOW.indexOf(order.status) : 0;

  const copyReference = () => {
    const val = order?.orderNumber || params.orderId;
    navigator.clipboard.writeText(val);
    toast.success(`Copied ${val}`);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-8 sm:p-12 shadow-luxury text-center space-y-6">
        <div
          className={cn(
            "mx-auto flex h-16 w-16 items-center justify-center rounded-full",
            isDeclined
              ? "bg-rose-100 text-rose-700"
              : order?.status === "accepted" || order?.status === "delivered"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-800"
          )}
        >
          {isDeclined ? (
            <XCircle className="h-8 w-8" />
          ) : order?.status === "accepted" || order?.status === "delivered" ? (
            <CheckCircle2 className="h-8 w-8" />
          ) : (
            <Clock className="h-8 w-8" />
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
            Live Order Status Page
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-medium">
            {order?.status === "in_review" || !order
              ? "Your Order Has Been Booked for Review"
              : `Order Status: ${statusMeta.label}`}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm text-[var(--muted)]">
            {statusMeta.description} Bookmark or revisit this page anytime to
            see live studio updates.
          </p>
        </div>

        {loading ? (
          <div className="h-44 rounded-2xl skeleton-warm" />
        ) : order ? (
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-6 text-left space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-warm)] pb-4">
              <div>
                <p className="text-xs uppercase tracking-widest text-[var(--muted)]">
                  Order ID / Reference
                </p>
                <div className="mt-0.5 flex items-center gap-2">
                  <p className="font-display text-xl font-semibold">
                    {order.orderNumber}
                  </p>
                  <button
                    type="button"
                    onClick={copyReference}
                    aria-label="Copy order number"
                    className="rounded-lg p-1.5 text-[var(--muted)] hover:bg-[var(--accent)]/25 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] font-mono text-[var(--muted)]">
                  ID: {order.id}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className={statusMeta.badgeClass}>
                  {statusMeta.label}
                </Badge>
                <button
                  type="button"
                  onClick={loadOrder}
                  aria-label="Refresh status"
                  className="rounded-full border border-[var(--border-warm)] p-2 text-[var(--muted)] hover:text-[var(--primary)] cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Live Timeline */}
            {!isDeclined && (
              <div className="grid grid-cols-5 gap-2">
                {STATUS_FLOW.map((step, idx) => {
                  const done = idx <= currentStep;
                  return (
                    <div key={step} className="space-y-1.5">
                      <div
                        className={cn(
                          "h-1.5 rounded-full transition-colors",
                          done ? "bg-[#C08457]" : "bg-[var(--border-warm)]"
                        )}
                      />
                      <p
                        className={cn(
                          "text-[10px] sm:text-[11px] capitalize",
                          done
                            ? "font-semibold text-[var(--text)]"
                            : "text-[var(--muted)]"
                        )}
                      >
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
            )}

            {order.declineReason && (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-900 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-200">
                <strong>Studio Note:</strong> {order.declineReason}
              </div>
            )}

            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between gap-4"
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

            <div className="flex items-center justify-between border-t border-[var(--border-warm)] pt-3 text-sm font-semibold">
              <span>Estimated Total</span>
              <span>
                {order.hasUnpricedItems ? "Confirm on Instagram" : formatPrice(order.total)}
              </span>
            </div>

            {order.measurements &&
              Object.values(order.measurements).some((v) => v && v.trim()) && (
                <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 text-xs space-y-1">
                  <p className="font-semibold uppercase tracking-widest text-[var(--primary)]">
                    Saved Custom Measurements
                  </p>
                  {order.measurements.wristOrHand && (
                    <p>Wrist / Hand: {order.measurements.wristOrHand}</p>
                  )}
                  {order.measurements.bustOrChest && (
                    <p>Bust / Chest: {order.measurements.bustOrChest}</p>
                  )}
                  {order.measurements.waistOrHip && (
                    <p>Waist / Hip: {order.measurements.waistOrHip}</p>
                  )}
                  {order.measurements.lengthOrHeight && (
                    <p>Length / Height: {order.measurements.lengthOrHeight}</p>
                  )}
                  {order.measurements.sleeveOrShoulder && (
                    <p>Sleeve / Shoulder: {order.measurements.sleeveOrShoulder}</p>
                  )}
                  {order.measurements.otherMeasurements && (
                    <p>Other: {order.measurements.otherMeasurements}</p>
                  )}
                </div>
              )}

            {order.notes && (
              <div className="rounded-xl border border-[var(--border-warm)] bg-[var(--surface)] p-3.5 text-xs">
                <p className="font-semibold uppercase tracking-widest text-[var(--primary)] mb-1">
                  Your Personal Message to Owner
                </p>
                <p className="italic">{order.notes}</p>
              </div>
            )}

            <div className="text-xs text-[var(--muted)] space-y-1 pt-1">
              <p>
                Booked on {formatDateTime(order.createdAt)} · Phone:{" "}
                <strong>{order.shippingAddress.phone}</strong>
              </p>
              <p>
                Destination: {order.shippingAddress.fullName},{" "}
                {order.shippingAddress.line1}, {order.shippingAddress.city}
              </p>
              {order.trackingNumber && (
                <p className="text-[var(--primary)] font-semibold">
                  Courier Tracking #: {order.trackingNumber}
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-6 text-sm text-[var(--muted)]">
            <Package className="mx-auto mb-2 h-6 w-6 text-[var(--primary)]" />
            Order ID: <span className="font-mono">{params.orderId}</span>
            <p className="mt-2 text-xs">
              Sign in with the Google account used to place this order to view
              full live details.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild variant="primary">
            <Link href="/account">
              <Sparkles className="h-4 w-4" />
              All My Orders
            </Link>
          </Button>
          <Button asChild variant="outline">
            <a
              href="https://instagram.com/beautiful_crochets"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on Instagram
            </a>
          </Button>
          <Button asChild variant="ghost">
            <Link href="/shop">Continue Browsing</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
