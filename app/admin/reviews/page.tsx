"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Review } from "@/types";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

export default function AdminReviewsPage() {
  const { getIdToken } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/reviews", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(data.reviews || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const setApproval = async (id: string, isApproved: boolean) => {
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ id, isApproved }),
      });
      if (!res.ok) throw new Error("Failed");
      setReviews((prev) =>
        prev.map((r) => (r.id === id ? { ...r, isApproved } : r))
      );
      toast.success(isApproved ? "Review approved" : "Review hidden");
    } catch {
      toast.error("Could not update review");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this review permanently?")) return;
    try {
      const token = await getIdToken();
      await fetch(`/api/admin/reviews?id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast.success("Review deleted.");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Moderation
        </p>
        <h1 className="font-display text-3xl font-medium">Patron Reviews</h1>
      </div>

      {loading ? (
        <div className="h-64 rounded-3xl skeleton-warm" />
      ) : reviews.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
          No reviews submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:flex-row sm:items-center shadow-sm"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex gap-0.5 text-[#C08457]">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <Badge variant={rev.isApproved ? "success" : "default"}>
                    {rev.isApproved ? "Published" : "Pending Review"}
                  </Badge>
                  <span className="text-xs text-[var(--muted)]">
                    {rev.productTitle || rev.productId} ·{" "}
                    {formatDate(rev.createdAt)}
                  </span>
                </div>
                <h3 className="font-display text-lg font-medium">
                  {rev.title}
                </h3>
                <p className="text-sm text-[var(--muted)]">{rev.body}</p>
                <p className="text-xs font-semibold">— {rev.userName}</p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!rev.isApproved ? (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => setApproval(rev.id, true)}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setApproval(rev.id, false)}
                  >
                    <X className="h-3.5 w-3.5" />
                    Hide
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(rev.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
