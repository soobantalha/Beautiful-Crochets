"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Check, Plus, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Product, Review } from "@/types";
import { formatDate, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";

export default function AdminReviewsPage() {
  const { getIdToken } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  const [userName, setUserName] = useState("");
  const [productId, setProductId] = useState("general");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const [revRes, prodRes] = await Promise.all([
        fetch("/api/admin/reviews", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch("/api/admin/products", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      if (revRes.ok) {
        const data = await revRes.json();
        setReviews(data.reviews || []);
      }
      if (prodRes.ok) {
        const pData = await prodRes.json();
        setProducts(pData.products || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const matched = products.find((p) => p.id === productId);
      const res = await fetch("/api/admin/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userName,
          productId,
          productTitle: matched ? matched.title : "General Store Review",
          rating,
          title,
          body,
          isApproved: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add review");
      setReviews((prev) => [data.review, ...prev]);
      setUserName("");
      setTitle("");
      setBody("");
      setRating(5);
      setShowAddForm(false);
      toast.success("Review published!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add review");
    } finally {
      setSaving(false);
    }
  };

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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Reviews & Testimonials
          </p>
          <h1 className="font-display text-3xl font-medium">Patron Reviews</h1>
        </div>
        <Button
          variant="primary"
          onClick={() => setShowAddForm((s) => !s)}
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? "Close Form" : "Add Review"}
        </Button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddReview}
          className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4 shadow-sm max-w-2xl"
        >
          <h2 className="font-display text-xl font-medium">
            Add a Curated Review
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="adm-rev-name">Patron Name</Label>
              <Input
                id="adm-rev-name"
                required
                placeholder="e.g. Priya Sharma"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-rev-prod">Product / Store</Label>
              <select
                id="adm-rev-prod"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)] px-3 text-sm"
              >
                <option value="general">General Store Testimonial</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Rating</Label>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="cursor-pointer p-0.5"
                >
                  <Star
                    className={cn(
                      "h-5 w-5",
                      star <= rating
                        ? "fill-[#C08457] text-[#C08457]"
                        : "text-[var(--muted)]/40"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adm-rev-title">Headline</Label>
            <Input
              id="adm-rev-title"
              required
              placeholder="e.g. Loved every stitch!"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="adm-rev-body">Review Text</Label>
            <Textarea
              id="adm-rev-body"
              required
              rows={3}
              placeholder="Paste the customer's Instagram DM or review feedback..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
          </div>

          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? "Publishing..." : "Publish Review"}
          </Button>
        </form>
      )}

      {loading ? (
        <div className="h-64 rounded-3xl skeleton-warm" />
      ) : reviews.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
          No reviews yet. Add your first real customer review above, or patrons
          can submit reviews on product pages.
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
                    {rev.isApproved ? "Published" : "Pending Approval"}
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
