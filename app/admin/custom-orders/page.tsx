"use client";

import React, { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { CustomOrder, CustomOrderStatus } from "@/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

const COLUMNS: { key: CustomOrderStatus; title: string }[] = [
  { key: "new", title: "New Requests" },
  { key: "in_progress", title: "In Progress" },
  { key: "done", title: "Completed" },
];

export default function AdminCustomOrdersPage() {
  const { getIdToken } = useAuth();
  const [items, setItems] = useState<CustomOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/custom-orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data.customOrders || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const moveStatus = async (id: string, status: CustomOrderStatus) => {
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/custom-orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Failed");
      setItems((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      toast.success(`Moved to ${status.replace("_", " ")}`);
    } catch {
      toast.error("Could not update status");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Bespoke Pipeline
        </p>
        <h1 className="font-display text-3xl font-medium">Custom Orders</h1>
      </div>

      {loading ? (
        <div className="h-80 rounded-3xl skeleton-warm" />
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {COLUMNS.map((col) => {
            const colItems = items.filter((i) => i.status === col.key);
            return (
              <div
                key={col.key}
                className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)]/70 p-4 space-y-4"
              >
                <div className="flex items-center justify-between px-2">
                  <h2 className="font-display text-lg font-medium">
                    {col.title}
                  </h2>
                  <Badge>{colItems.length}</Badge>
                </div>

                {colItems.length === 0 ? (
                  <p className="py-10 text-center text-xs text-[var(--muted)]">
                    Empty stage
                  </p>
                ) : (
                  <div className="space-y-3">
                    {colItems.map((order) => (
                      <div
                        key={order.id}
                        className="rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-sm space-y-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-base font-medium">
                              {order.productType}
                            </p>
                            <p className="text-xs text-[var(--muted)]">
                              {order.name} · {order.email}
                            </p>
                          </div>
                          <span className="text-[11px] text-[var(--muted)]">
                            {formatDate(order.createdAt)}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {order.colors?.map((c) => (
                            <Badge key={c} variant="outline" className="text-[10px]">
                              {c}
                            </Badge>
                          ))}
                        </div>

                        <div className="text-xs text-[var(--muted)] space-y-1">
                          <p>
                            <strong>Size:</strong> {order.size} ·{" "}
                            <strong>Budget:</strong> {order.budget}
                          </p>
                          <p>
                            <strong>Deadline:</strong> {order.deadline}
                          </p>
                          <p className="italic pt-1">“{order.notes}”</p>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border-warm)]">
                          {col.key !== "new" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => moveStatus(order.id, "new")}
                            >
                              New
                            </Button>
                          )}
                          {col.key !== "in_progress" && (
                            <Button
                              size="sm"
                              variant="primary"
                              onClick={() => moveStatus(order.id, "in_progress")}
                            >
                              In Progress
                            </Button>
                          )}
                          {col.key !== "done" && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => moveStatus(order.id, "done")}
                            >
                              Mark Done
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
