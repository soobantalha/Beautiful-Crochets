"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  Check,
  Clock,
  DollarSign,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  Mail,
  MessageCircle,
  Package,
  Palette,
  Phone,
  Plus,
  Star,
  Type,
  Users,
  X,
  HardDrive,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order, Product, VisitorLog } from "@/types";
import { formatDate, formatPrice } from "@/lib/utils";
import { ORDER_STATUS_META } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

interface OverviewData {
  kpis: {
    revenue: number;
    orders: number;
    inReview: number;
    accepted: number;
    customers: number;
    unreadMessages: number;
    pendingReviews: number;
    newCustomOrders: number;
  };
  chartData: { date: string; revenue: number }[];
  inReviewOrders: Order[];
  recentOrders: Order[];
  recentVisitors?: VisitorLog[];
  lowStock: Product[];
  googleSheetUrl: string;
}

export default function AdminDashboardPage() {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [actingOrderId, setActingOrderId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/overview", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDecision = async (
    order: Order,
    decision: "accepted" | "declined"
  ) => {
    let declineReason = "";
    if (decision === "declined") {
      const reason = window.prompt(
        `Optional note for declining ${order.orderNumber} (shown to patron):`,
        ""
      );
      if (reason === null) return;
      declineReason = reason;
    }

    setActingOrderId(order.id);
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
          status: decision,
          declineReason,
        }),
      });
      if (!res.ok) throw new Error("Failed to update order");

      toast.success(
        decision === "accepted"
          ? `Order ${order.orderNumber} accepted & synced to Google Sheet!`
          : `Order ${order.orderNumber} declined.`
      );
      load();
    } catch {
      toast.error("Could not update order");
    } finally {
      setActingOrderId(null);
    }
  };

  const kpis = [
    {
      label: "Confirmed Value",
      value: data ? formatPrice(data.kpis.revenue) : "₹0",
      sub: `${data?.kpis.accepted ?? 0} accepted / active`,
      icon: DollarSign,
    },
    {
      label: "Orders In Review",
      value: data ? String(data.kpis.inReview) : "0",
      sub: "Awaiting Accept / Decline",
      icon: Clock,
      highlight: (data?.kpis.inReview || 0) > 0,
    },
    {
      label: "Total Orders",
      value: data ? String(data.kpis.orders) : "0",
      sub: `${data?.kpis.newCustomOrders ?? 0} new custom requests`,
      icon: Package,
    },
    {
      label: "Active Patrons",
      value: data ? String(data.kpis.customers) : "0",
      sub: `${data?.kpis.unreadMessages ?? 0} unread msgs · ${data?.kpis.pendingReviews ?? 0} reviews`,
      icon: Users,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Executive Hero Banner with subtle logo ambiance */}
      <div className="relative overflow-hidden flex flex-col justify-between gap-6 rounded-3xl border border-[#E8C4A0]/40 bg-[#211813] p-6 sm:p-8 text-[#FAF6F0] shadow-luxury lg:flex-row lg:items-center">
        <Image
          src="/logo.jpg"
          alt=""
          aria-hidden="true"
          fill
          className="object-cover scale-110 opacity-20 blur-xl pointer-events-none"
        />
        <div className="relative z-10 flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#E8C4A0]/65 bg-[#FAF6F0] shadow-lg">
            <Image
              src="/logo.jpg"
              alt="Beautiful Crochets Seal"
              fill
              className="object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E8C4A0]">
              Executive Command Center
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-medium text-[#FAF6F0]">
              Beautiful Crochets Atelier
            </h1>
            <p className="text-xs text-[#FAF6F0]/75 mt-0.5">
              Manage your handmade display gallery, edit website text, monitor
              Cloudinary/Firestore storage & confirm orders on Instagram.
            </p>
          </div>
        </div>

        {/* Quick Control Strip */}
        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <Button
            asChild
            size="sm"
            className="bg-gradient-to-r from-[#C08457] to-[#D9A67A] text-[#14100D] font-semibold hover:brightness-110"
          >
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              New Product
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#E8C4A0]/40 bg-[#FAF6F0]/10 text-[#FAF6F0] hover:bg-[#FAF6F0]/20"
          >
            <Link href="/admin/orders">
              <Package className="h-4 w-4" />
              Manage Orders
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#E8C4A0]/40 bg-[#FAF6F0]/10 text-[#FAF6F0] hover:bg-[#FAF6F0]/20"
          >
            <Link href="/admin/content">
              <Type className="h-4 w-4" />
              Edit Site Text
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="border-[#E8C4A0]/40 bg-[#FAF6F0]/10 text-[#FAF6F0] hover:bg-[#FAF6F0]/20"
          >
            <Link href="/admin/storage">
              <HardDrive className="h-4 w-4" />
              Storage
            </Link>
          </Button>
          {data?.googleSheetUrl && (
            <Button
              asChild
              size="sm"
              className="bg-[#FAF6F0] text-[#2A211B] hover:bg-[#E8C4A0]"
            >
              <a
                href={data.googleSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <FileSpreadsheet className="h-4 w-4" />
                Open Google Sheet
                <ExternalLink className="h-3 w-3" />
              </a>
            </Button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                {kpi.label}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)]/30 text-[var(--primary)]">
                <kpi.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">
              {loading ? "—" : kpi.value}
            </p>
            <p className="mt-1 text-xs text-[var(--muted)]">{kpi.sub}</p>
          </div>
        ))}
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          href="/admin/messages"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs font-medium hover:border-[var(--primary)] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-[var(--primary)]" />
            Unread Inbox
          </span>
          <Badge>{data?.kpis.unreadMessages ?? 0}</Badge>
        </Link>
        <Link
          href="/admin/custom-orders"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs font-medium hover:border-[var(--primary)] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--primary)]" />
            Custom Requests
          </span>
          <Badge>{data?.kpis.newCustomOrders ?? 0}</Badge>
        </Link>
        <Link
          href="/admin/reviews"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs font-medium hover:border-[var(--primary)] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Star className="h-4 w-4 text-[var(--primary)]" />
            Pending Reviews
          </span>
          <Badge>{data?.kpis.pendingReviews ?? 0}</Badge>
        </Link>
        <Link
          href="/admin/customers"
          className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs font-medium hover:border-[var(--primary)] transition-colors"
        >
          <span className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[var(--primary)]" />
            Admins & Users
          </span>
          <Badge>{data?.kpis.customers ?? 0}</Badge>
        </Link>
      </div>

      {/* Live Orders In Review Queue — One-Click Accept / Decline / Instagram */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-medium">
              Orders Awaiting Review
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Accept or decline newly booked orders, then connect with the
              patron on Instagram DM.
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-[var(--primary)] hover:underline"
          >
            All Orders →
          </Link>
        </div>

        {loading ? (
          <div className="h-28 rounded-2xl skeleton-warm" />
        ) : !data?.inReviewOrders?.length ? (
          <p className="py-8 text-center text-sm text-[var(--muted)]">
            No orders awaiting review right now.
          </p>
        ) : (
          <div className="space-y-3">
            {data.inReviewOrders.map((ord) => {
              const busy = actingOrderId === ord.id;
              return (
                <div
                  key={ord.id}
                  className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4 lg:flex-row lg:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-display text-base font-semibold">
                        {ord.orderNumber}
                      </span>
                      <Badge className={ORDER_STATUS_META.in_review.badgeClass}>
                        In Review
                      </Badge>
                      <span className="font-semibold text-sm">
                        {ord.hasUnpricedItems ? "On Request" : formatPrice(ord.total)}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--muted)]">
                      <strong>{ord.shippingAddress?.fullName}</strong> ·{" "}
                      {ord.shippingAddress?.phone}
                      {ord.instagramHandle ? ` · IG: ${ord.instagramHandle}` : ""} ·{" "}
                      {ord.userEmail} · {ord.shippingAddress?.city}
                    </p>
                    <p className="text-xs text-[var(--text)]/80">
                      {ord.items.map((i) => `${i.qty}× ${i.title}`).join(", ")}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {ord.shippingAddress?.phone && (
                      <Button asChild size="sm" variant="outline">
                        <a href={`tel:${ord.shippingAddress.phone}`}>
                          <Phone className="h-3.5 w-3.5" />
                          Call
                        </a>
                      </Button>
                    )}
                    <Button asChild size="sm" variant="outline">
                      <a
                        href={
                          ord.instagramHandle
                            ? `https://instagram.com/${ord.instagramHandle.replace(/^@/, "")}`
                            : "https://instagram.com/beautiful_crochets"
                        }
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle className="h-3.5 w-3.5 text-[#C08457]" />
                        Instagram
                      </a>
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={busy}
                      onClick={() => handleDecision(ord, "accepted")}
                    >
                      <Check className="h-3.5 w-3.5" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy}
                      onClick={() => handleDecision(ord, "declined")}
                    >
                      <X className="h-3.5 w-3.5" />
                      Decline
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 30-Day Revenue Chart */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6">
          <h2 className="font-display text-xl font-medium">
            30-Day Order Value (₹ INR)
          </h2>
          <p className="text-xs text-[var(--muted)]">
            Daily order totals excluding declined and cancelled bookings
          </p>
        </div>
        <div className="h-72 w-full">
          {loading ? (
            <div className="h-full w-full rounded-2xl skeleton-warm" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.chartData || []}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C08457" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#C08457" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 11, fill: "#7A6A5C" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#7A6A5C" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--surface)",
                    borderColor: "var(--border-warm)",
                    borderRadius: "1rem",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#C08457"
                  strokeWidth={2.5}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Live Visitors Short Feed (Synced mirror of Google Sheets) */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-medium flex items-center gap-2">
              <Eye className="h-4 w-4 text-[var(--primary)]" />
              Recent Visitors (Short Sheet View)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Unique visitor IDs, names & latest page visited
            </p>
          </div>
          <Link
            href="/admin/visitors"
            className="text-xs font-medium text-[var(--primary)] hover:underline"
          >
            All Visitors →
          </Link>
        </div>
        {!data?.recentVisitors?.length ? (
          <p className="py-6 text-center text-sm text-[var(--muted)]">
            No live visitor entries yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.recentVisitors.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-3.5 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate">{v.name}</span>
                  <span className="font-mono text-[10px] text-[var(--primary)]">
                    {v.visitorId}
                  </span>
                </div>
                <p className="text-[var(--muted)] truncate">{v.lastAction}</p>
                <p className="text-[10px] text-[var(--muted)]">
                  {v.visitCount} visits · {formatDate(v.lastSeenAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom 2-column: Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-medium">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              View All →
            </Link>
          </div>
          {!data?.recentOrders?.length ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">
              No orders booked yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-warm)]">
              {data.recentOrders.map((ord) => {
                const meta =
                  ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.in_review;
                return (
                  <div
                    key={ord.id}
                    className="flex items-center justify-between py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium">{ord.orderNumber}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {ord.shippingAddress?.fullName} ·{" "}
                        {formatDate(ord.createdAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge className={meta.badgeClass}>{meta.label}</Badge>
                      <span className="font-semibold">
                        {formatPrice(ord.total)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#C08457]" />
              Low Stock Alerts
            </h2>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              Manage →
            </Link>
          </div>
          {!data?.lowStock?.length ? (
            <p className="py-8 text-center text-sm text-[var(--muted)]">
              All pieces are comfortably stocked.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-warm)]">
              {data.lowStock.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-3 text-sm"
                >
                  <Link
                    href={`/admin/products/${p.id}/edit`}
                    className="truncate font-medium hover:text-[var(--primary)] pr-3"
                  >
                    {p.title}
                  </Link>
                  <Badge variant={p.stock === 0 ? "error" : "default"}>
                    {p.stock} left
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
