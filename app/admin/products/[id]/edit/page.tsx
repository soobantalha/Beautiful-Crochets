"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Product } from "@/types";
import { ProductForm } from "@/components/admin/ProductForm";

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const { getIdToken } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const token = await getIdToken();
        const res = await fetch(`/api/admin/products/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);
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
          Catalog Management
        </p>
        <h1 className="font-display text-3xl font-medium">Edit Product</h1>
      </div>
      {loading ? (
        <div className="h-96 rounded-3xl skeleton-warm" />
      ) : product ? (
        <ProductForm initialProduct={product} />
      ) : (
        <p className="text-sm text-[var(--muted)]">Product not found.</p>
      )}
    </div>
  );
}
