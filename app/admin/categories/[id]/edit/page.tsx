"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Category } from "@/types";
import { CategoryForm } from "@/components/admin/CategoryForm";

export default function EditCategoryPage() {
  const params = useParams<{ id: string }>();
  const { getIdToken } = useAuth();
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const token = await getIdToken();
        const res = await fetch(`/api/admin/categories/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setCategory(data.category);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id, getIdToken]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Collections
        </p>
        <h1 className="font-display text-3xl font-medium">Edit Category</h1>
      </div>
      {loading ? (
        <div className="h-72 rounded-3xl skeleton-warm" />
      ) : category ? (
        <CategoryForm initialCategory={category} />
      ) : (
        <p className="text-sm text-[var(--muted)]">Category not found.</p>
      )}
    </div>
  );
}
