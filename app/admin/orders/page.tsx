"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Mail, MessageCircle, Package, Phone, Search, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order, OrderStatus, PaymentStatus } from "@/types";
import { ORDER_STATUS_META } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";

export default function AdminOrdersPage() {
  const { getIdToken } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [editStatus, setEditStatus] = useState<OrderStatus>("in_review");
  const [editPaymentStatus, setEditPaymentStatus] =
    useState<PaymentStatus>("pending");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [adminNotes, setAdminNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrder = (order: Order) => {
    setSelectedOrder(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus);
    setTrackingNumber(order.trackingNumber || "");
    setDeclineReason(order.declineReason || "");
    setAdminNotes(order.adminNotes || "");
  };

  const quickDecision = async (
    order: Order,
    status: "accepted" | "declined"
  ) => {
    let reason = "";
    if (status === "declined") {
      const input = window.prompt(
        `Reason for declining ${order.orderNumber} (optional):`,
        ""
      );
      if (input === null) return;
      reason = input;
    }

    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          status,
          declineReason: reason,
        }),
      });
      if (!res.ok) throw new Error("Failed");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id ? { ...o, status, declineReason: reason } : o
        )
      );
      toast.success(
        status === "accepted" ? "Order accepted!" : "Order declined."
      );
    } catch {
      toast.error("Could not update order");
    }
  };

  const handleSaveOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setSaving(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId: selectedOrder.id,
          status: editStatus,
          paymentStatus: editPaymentStatus,
          trackingNumber,
          declineReason,
          adminNotes,
        }),
      });
      if (!res.ok) throw new Error("Failed to update order");

      setOrders((prev) =>
        prev.map((o) =>
          o.id === selectedOrder.id
            ? {
                ...o,
                status: editStatus,
                paymentStatus: editPaymentStatus,
                trackingNumber,
                declineReason,
                adminNotes,
              }
            : o
        )
      );
      setSelectedOrder(null);
      toast.success("Order updated & synced.");
    } catch {
      toast.error("Could not update order");
    } finally {
      setSaving(false);
    }
  };

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    const q = search.toLowerCase();
    if (!q) return true;
    return `${o.orderNumber} ${o.shippingAddress?.fullName} ${o.shippingAddress?.phone} ${o.userEmail}`
      .toLowerCase()
      .includes(q);
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Order Review & Fulfillment
        </p>
        <h1 className="font-display text-3xl font-medium">Orders</h1>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <Input
            placeholder="Order #, patron name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter orders by status"
          className="h-10 rounded-full border border-[var(--border-warm)] bg-[var(--bg)] px-4 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="in_review">In Review</option>
          <option value="accepted">Accepted</option>
          <option value="processing">Crafting / Processing</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="declined">Declined</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-warm)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="p-4">Order</th>
              <th className="p-4">Patron & Instagram</th>
              <th className="p-4">Status</th>
              <th className="p-4">Total</th>
              <th className="p-4 text-right">Controls</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-warm)]">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[var(--muted)]">
                  Loading orders...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-10 text-center text-[var(--muted)]">
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((ord) => {
                const meta =
                  ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.in_review;
                const igUrl = ord.instagramHandle
                  ? `https://instagram.com/${ord.instagramHandle.replace(/^@/, "")}`
                  : "https://instagram.com/beautiful_crochets";
                return (
                  <tr key={ord.id} className="hover:bg-[var(--bg)]/40">
                    <td className="p-4">
                      <p className="font-semibold">{ord.orderNumber}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {formatDateTime(ord.createdAt)}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="font-medium">
                        {ord.shippingAddress?.fullName}
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {ord.shippingAddress?.phone}
                        {ord.instagramHandle ? ` · ${ord.instagramHandle}` : ""} ·{" "}
                        {ord.shippingAddress?.city}
                      </p>
                    </td>
                    <td className="p-4">
                      <Badge className={meta.badgeClass}>{meta.label}</Badge>
                    </td>
                    <td className="p-4 font-semibold">
                      {ord.hasUnpricedItems ? "On Request" : formatPrice(ord.total)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        {ord.status === "in_review" && (
                          <>
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => quickDecision(ord, "accepted")}
                            >
                              <Check className="h-3.5 w-3.5" />
                              Accept
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => quickDecision(ord, "declined")}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Decline
                            </Button>
                          </>
                        )}
                        <Button asChild size="sm" variant="outline">
                          <a href={igUrl} target="_blank" rel="noreferrer">
                            <MessageCircle className="h-3.5 w-3.5 text-[#C08457]" />
                            IG
                          </a>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openOrder(ord)}
                        >
                          Manage
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setSelectedOrder(null)}
          />
          <aside className="relative z-10 h-full w-full max-w-lg overflow-y-auto bg-[var(--surface)] p-6 sm:p-8 shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-warm)] pb-4">
              <div className="flex items-center gap-2.5">
                <Package className="h-5 w-5 text-[var(--primary)]" />
                <h2 className="font-display text-2xl font-medium">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close drawer"
                className="p-2 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4 text-sm">
              <p className="font-semibold">
                {selectedOrder.shippingAddress.fullName}
              </p>
              <p className="text-xs text-[var(--muted)]">
                Phone: <strong>{selectedOrder.shippingAddress.phone}</strong> ·{" "}
                {selectedOrder.userEmail}
                {selectedOrder.instagramHandle ? ` · IG: ${selectedOrder.instagramHandle}` : ""}
              </p>
              <p className="text-xs text-[var(--muted)]">
                {selectedOrder.shippingAddress.line1},{" "}
                {selectedOrder.shippingAddress.city},{" "}
                {selectedOrder.shippingAddress.postalCode},{" "}
                {selectedOrder.shippingAddress.country}
              </p>
              {selectedOrder.measurements &&
                Object.values(selectedOrder.measurements).some(
                  (v) => v && v.trim()
                ) && (
                  <div className="pt-2 border-t border-[var(--border-warm)] text-xs space-y-1">
                    <p className="font-semibold uppercase tracking-widest text-[var(--primary)]">
                      Custom Measurements
                    </p>
                    {selectedOrder.measurements.wristOrHand && (
                      <p>Wrist / Hand: {selectedOrder.measurements.wristOrHand}</p>
                    )}
                    {selectedOrder.measurements.bustOrChest && (
                      <p>Bust / Chest: {selectedOrder.measurements.bustOrChest}</p>
                    )}
                    {selectedOrder.measurements.waistOrHip && (
                      <p>Waist / Hip: {selectedOrder.measurements.waistOrHip}</p>
                    )}
                    {selectedOrder.measurements.lengthOrHeight && (
                      <p>Length / Height: {selectedOrder.measurements.lengthOrHeight}</p>
                    )}
                    {selectedOrder.measurements.sleeveOrShoulder && (
                      <p>Sleeve / Shoulder: {selectedOrder.measurements.sleeveOrShoulder}</p>
                    )}
                    {selectedOrder.measurements.otherMeasurements && (
                      <p>Other: {selectedOrder.measurements.otherMeasurements}</p>
                    )}
                  </div>
                )}
              {selectedOrder.notes && (
                <p className="pt-2 text-xs italic text-[var(--primary)]">
                  Personal Message: “{selectedOrder.notes}”
                </p>
              )}
              <div className="flex flex-wrap gap-2 pt-2">
                {selectedOrder.shippingAddress.phone && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`tel:${selectedOrder.shippingAddress.phone}`}>
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>
                  </Button>
                )}
                {selectedOrder.userEmail && (
                  <Button asChild size="sm" variant="outline">
                    <a href={`mailto:${selectedOrder.userEmail}`}>
                      <Mail className="h-3.5 w-3.5" />
                      Email
                    </a>
                  </Button>
                )}
                <Button asChild size="sm" variant="outline">
                  <a
                    href={
                      selectedOrder.instagramHandle
                        ? `https://instagram.com/${selectedOrder.instagramHandle.replace(/^@/, "")}`
                        : "https://instagram.com/beautiful_crochets"
                    }
                    target="_blank"
                    rel="noreferrer"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-[#C08457]" />
                    Instagram
                  </a>
                </Button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                Items
              </h3>
              {selectedOrder.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex justify-between rounded-xl border border-[var(--border-warm)] px-3 py-2"
                >
                  <span>
                    {item.qty} × {item.title}
                  </span>
                  <span className="font-semibold">
                    {item.price ? formatPrice(item.price * item.qty) : "On Request"}
                  </span>
                </div>
              ))}
              <div className="flex justify-between pt-2 font-display text-lg font-semibold">
                <span>Total</span>
                <span>
                  {selectedOrder.hasUnpricedItems ? "On Request" : formatPrice(selectedOrder.total)}
                </span>
              </div>
            </div>

            <form
              onSubmit={handleSaveOrder}
              className="space-y-4 border-t border-[var(--border-warm)] pt-5"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Order Status</Label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as OrderStatus)
                    }
                    className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] px-3 text-sm"
                  >
                    <option value="in_review">In Review</option>
                    <option value="accepted">Accepted</option>
                    <option value="processing">Crafting / Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="declined">Declined</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>Payment Settlement</Label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) =>
                      setEditPaymentStatus(e.target.value as PaymentStatus)
                    }
                    className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] px-3 text-sm"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Settled / Paid</option>
                    <option value="failed">Failed</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              </div>

              {(editStatus === "declined" || declineReason) && (
                <div className="space-y-1.5">
                  <Label>Decline Reason (Shown to Patron)</Label>
                  <Input
                    value={declineReason}
                    onChange={(e) => setDeclineReason(e.target.value)}
                    placeholder="e.g. Custom yarn shade out of stock until next week"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <Label>Courier Tracking Number</Label>
                <Input
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                  placeholder="e.g. TCS-9384729 / DHL-..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Internal Studio Notes</Label>
                <Textarea
                  rows={3}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-full"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save & Sync Order"}
              </Button>
            </form>
          </aside>
        </div>
      )}
    </div>
  );
}
