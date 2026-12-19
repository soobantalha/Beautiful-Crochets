"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Edit3, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Category } from "@/types";
import { Button } from "@/components/ui/button";

export default function AdminCategoriesPage() {
  const { getIdToken } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/categories", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to delete");
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success("Category deleted.");
    } catch {
      toast.error("Could not delete category");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Collections
          </p>
          <h1 className="font-display text-3xl font-medium">Categories</h1>
        </div>
        <Button asChild variant="primary">
          <Link href="/admin/categories/new">
            <Plus className="h-4 w-4" />
            New Category
          </Link>
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-64 rounded-3xl skeleton-warm" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center text-sm text-[var(--muted)]">
          No categories yet. Run <code className="font-mono">npm run seed</code> or create your first category.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm flex flex-col"
            >
              <div className="relative h-44 w-full bg-[var(--accent)]/20">
                <Image
                  src={cat.image || "/products/sample-tote/main.svg"}
                  alt={cat.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h2 className="font-display text-xl font-medium">{cat.name}</h2>
                  <p className="text-xs text-[var(--muted)]">/{cat.slug}</p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--muted)] line-clamp-2">
                    {cat.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-warm)]">
                  <Button asChild size="sm" variant="outline" className="flex-1">
                    <Link href={`/admin/categories/${cat.id}/edit`}>
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(cat.id, cat.name)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
