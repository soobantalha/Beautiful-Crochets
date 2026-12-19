"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Edit3, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import type { Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";
import { Switch } from "@/components/ui/primitives";

export default function AdminProductsPage() {
  const { getIdToken, isSuperAdmin } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/products", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data.products || []);
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleBulkActive = async (isActive: boolean) => {
    if (selectedIds.length === 0) return;
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ids: selectedIds, isActive }),
      });
      if (!res.ok) throw new Error("Bulk update failed");
      toast.success(
        `${selectedIds.length} products ${isActive ? "activated" : "deactivated"}.`
      );
      setSelectedIds([]);
      loadProducts();
    } catch {
      toast.error("Failed to run bulk update");
    }
  };

  const handleQuickPatch = async (
    id: string,
    patch: Partial<Pick<Product, "stock" | "featured" | "isActive">>
  ) => {
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Update failed");
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
      );
      toast.success("Updated");
    } catch {
      toast.error("Could not update product");
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"? This cannot be undone.`)) {
      return;
    }
    try {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Delete failed");
      setProducts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Product deleted permanently.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const filtered = products.filter((p) =>
    `${p.title} ${p.sku} ${p.category}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Catalog Management
          </p>
          <h1 className="font-display text-3xl font-medium">Products</h1>
        </div>
        <Button asChild variant="primary">
          <Link href="/admin/products/new">
            <Plus className="h-4 w-4" />
            New Product
          </Link>
        </Button>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <Input
            placeholder="Search by title, SKU, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--muted)]">
              {selectedIds.length} selected:
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkActive(true)}
            >
              Activate
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleBulkActive(false)}
            >
              Deactivate
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[var(--border-warm)] text-xs uppercase tracking-wider text-[var(--muted)]">
            <tr>
              <th className="p-4 w-10">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={
                    filtered.length > 0 &&
                    selectedIds.length === filtered.length
                  }
                  onChange={(e) =>
                    setSelectedIds(
                      e.target.checked ? filtered.map((p) => p.id) : []
                    )
                  }
                />
              </th>
              <th className="p-4">Piece</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock (Inline)</th>
              <th className="p-4">Featured</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-warm)]">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[var(--muted)]">
                  Loading products...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-10 text-center text-[var(--muted)]">
                  No products found. Run <code className="font-mono">npm run seed</code> or add a new product.
                </td>
              </tr>
            ) : (
              filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[var(--bg)]/40">
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(product.id)}
                      onChange={() => toggleSelect(product.id)}
                      aria-label={`Select ${product.title}`}
                    />
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-xl bg-[var(--accent)]/20">
                        <Image
                          src={
                            product.images?.[0] ||
                            "/products/sample-tote/main.svg"
                          }
                          alt={product.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-medium">{product.title}</p>
                        <p className="text-xs text-[var(--muted)]">
                          {product.sku} · {product.category}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 font-semibold">
                    {formatPrice(product.price)}
                  </td>
                  <td className="p-4">
                    <input
                      type="number"
                      min={0}
                      defaultValue={product.stock}
                      onBlur={(e) => {
                        const next = Number(e.target.value);
                        if (!Number.isNaN(next) && next !== product.stock) {
                          handleQuickPatch(product.id, { stock: next });
                        }
                      }}
                      className="w-20 rounded-xl border border-[var(--border-warm)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium"
                    />
                  </td>
                  <td className="p-4">
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickPatch(product.id, {
                          featured: !product.featured,
                        })
                      }
                      aria-label="Toggle featured"
                      className="cursor-pointer"
                    >
                      <Badge variant={product.featured ? "caramel" : "outline"}>
                        <Sparkles className="mr-1 h-3 w-3" />
                        {product.featured ? "Featured" : "Standard"}
                      </Badge>
                    </button>
                  </td>
                  <td className="p-4">
                    <Switch
                      checked={product.isActive}
                      onCheckedChange={(checked) =>
                        handleQuickPatch(product.id, { isActive: checked })
                      }
                    />
                  </td>
                  <td className="p-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/admin/products/${product.id}/edit`}>
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </Button>
                      {isSuperAdmin && (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(product.id, product.title)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
