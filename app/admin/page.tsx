"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  DollarSign,
  Mail,
  Package,
  Plus,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Order, Product } from "@/types";
import { formatDate, formatPrice } from "@/lib/utils";
import { ORDER_STATUS_META } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

interface OverviewData {
  kpis: {
    revenue: number;
    orders: number;
    customers: number;
    unreadMessages: number;
  };
  chartData: { date: string; revenue: number }[];
  recentOrders: Order[];
  lowStock: Product[];
}

export default function AdminDashboardPage() {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const token = await getIdToken();
        const res = await fetch("/api/admin/overview", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const json = await res.json();
          if (active) setData(json);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [getIdToken]);

  const kpis = [
    {
      label: "Total Revenue",
      value: data ? formatPrice(data.kpis.revenue) : "$0",
      icon: DollarSign,
    },
    {
      label: "Orders",
      value: data ? String(data.kpis.orders) : "0",
      icon: Package,
    },
    {
      label: "Registered Patrons",
      value: data ? String(data.kpis.customers) : "0",
      icon: Users,
    },
    {
      label: "Unread Messages",
      value: data ? String(data.kpis.unreadMessages) : "0",
      icon: Mail,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Studio Overview
          </p>
          <h1 className="font-display text-3xl font-medium">
            Atelier Dashboard
          </h1>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="primary">
            <Link href="/admin/products/new">
              <Plus className="h-4 w-4" />
              New Product
            </Link>
          </Button>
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
            <p className="mt-4 font-display text-3xl font-semibold">
              {loading ? "—" : kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* 30-Day Revenue Chart */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-medium">
              30-Day Revenue ($ USD)
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Daily order totals excluding cancelled orders
            </p>
          </div>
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
              No orders placed yet.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-warm)]">
              {data.recentOrders.map((ord) => {
                const meta =
                  ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.pending;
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
