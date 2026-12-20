"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/shop/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/card";
import { cn, formatPrice } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export function ShopCatalog({
  initialProducts,
  categories,
  initialCategory = "",
}: {
  initialProducts: Product[];
  categories: Category[];
  initialCategory?: string;
}) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [maxPriceInr, setMaxPriceInr] = useState<number>(15000);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(9);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const addItem = useCartStore((s) => s.addItem);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    initialProducts.forEach((p) => p.tags?.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [initialProducts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = initialProducts.filter((p) => {
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (p.price != null && p.price > maxPriceInr * 100) return false;
      if (
        selectedTags.length > 0 &&
        !selectedTags.every((t) => p.tags?.includes(t))
      ) {
        return false;
      }
      if (q) {
        const hay =
          `${p.title} ${p.description} ${p.materials} ${p.tags?.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "price-asc")
        return (a.price || Number.MAX_SAFE_INTEGER) - (b.price || Number.MAX_SAFE_INTEGER);
      if (sortBy === "price-desc")
        return (b.price || 0) - (a.price || 0);
      if (sortBy === "newest") {
        return (b.createdAt || "").localeCompare(a.createdAt || "");
      }
      // featured first
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.createdAt || "").localeCompare(a.createdAt || "");
    });
  }, [
    initialProducts,
    search,
    selectedCategory,
    selectedTags,
    maxPriceInr,
    sortBy,
  ]);

  const visibleProducts = filtered.slice(0, visibleCount);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const resetFilters = () => {
    setSearch("");
    setSelectedCategory("");
    setSelectedTags([]);
    setMaxPriceInr(15000);
    setSortBy("featured");
  };

  const FilterPanel = (
    <div className="space-y-8">
      {/* Search */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)] mb-3">
          Search Atelier
        </h3>
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tote, cardigan, merino..."
            className="pl-10"
          />
        </div>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)] mb-3">
          Categories
        </h3>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={cn(
              "w-full text-left rounded-xl px-3.5 py-2 text-sm transition-colors cursor-pointer",
              selectedCategory === ""
                ? "bg-[#2A211B] text-[#FAF6F0] dark:bg-[#D9A67A] dark:text-[#14100D] font-medium"
                : "hover:bg-[var(--accent)]/20 text-[var(--text)]"
            )}
          >
            All Pieces ({initialProducts.length})
          </button>
          {categories.map((cat) => {
            const count = initialProducts.filter(
              (p) => p.category === cat.slug
            ).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.slug)}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-sm transition-colors cursor-pointer",
                  selectedCategory === cat.slug
                    ? "bg-[#2A211B] text-[#FAF6F0] dark:bg-[#D9A67A] dark:text-[#14100D] font-medium"
                    : "hover:bg-[var(--accent)]/20 text-[var(--text)]"
                )}
              >
                <span>{cat.name}</span>
                <span className="text-xs opacity-70">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Ceiling Slider */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
            Max Price
          </h3>
          <span className="text-sm font-semibold text-[var(--primary)]">
            Up to ₹{maxPriceInr.toLocaleString("en-IN")}
          </span>
        </div>
        <input
          type="range"
          min={500}
          max={15000}
          step={250}
          value={maxPriceInr}
          onChange={(e) => setMaxPriceInr(Number(e.target.value))}
          aria-label="Maximum price"
          className="w-full accent-[#C08457] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[var(--muted)] mt-1">
          <span>₹500</span>
          <span>₹15,000</span>
        </div>
      </div>

      {/* Tags */}
      {allTags.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)] mb-3">
            Tags & Fiber
          </h3>
          <div className="flex flex-wrap gap-2">
            {allTags.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer",
                    active
                      ? "bg-[#C08457] text-white border-[#C08457]"
                      : "border-[var(--border-warm)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--primary)]"
                  )}
                >
                  #{tag}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {(selectedCategory || selectedTags.length > 0 || search || maxPriceInr < 15000) && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={resetFilters}
          className="w-full"
        >
          Reset All Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[var(--border-warm)] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
          The Atelier Collection
        </p>
        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <h1 className="font-display text-4xl font-medium sm:text-5xl">
            Handcrafted Pieces
          </h1>
          <p className="max-w-md text-sm text-[var(--muted)]">
            Every creation is lovingly crocheted in small batches. Once a piece
            sells out, our artisans craft the next edition to order.
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </Button>
          <span className="text-sm text-[var(--muted)]">
            Showing <strong className="text-[var(--text)]">{filtered.length}</strong>{" "}
            {filtered.length === 1 ? "piece" : "pieces"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="h-9 rounded-full border border-[var(--border-warm)] bg-[var(--surface)] px-4 text-xs font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          >
            <option value="featured">Sort: Featured</option>
            <option value="newest">Sort: Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <div className="hidden sm:flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={cn(
                "rounded-full p-1.5 transition-colors cursor-pointer",
                viewMode === "grid"
                  ? "bg-[#2A211B] text-[#FAF6F0] dark:bg-[#D9A67A] dark:text-[#14100D]"
                  : "text-[var(--muted)]"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={cn(
                "rounded-full p-1.5 transition-colors cursor-pointer",
                viewMode === "list"
                  ? "bg-[#2A211B] text-[#FAF6F0] dark:bg-[#D9A67A] dark:text-[#14100D]"
                  : "text-[var(--muted)]"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid + Sidebar */}
      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm">
            {FilterPanel}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {visibleProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] px-6 py-20 text-center">
              <p className="font-display text-2xl font-medium">
                No pieces match those filters
              </p>
              <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
                Try widening your price ceiling or clearing a category filter—or
                commission a custom piece tailored to your vision.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button variant="primary" onClick={resetFilters}>
                  Clear Filters
                </Button>
                <Button asChild variant="outline">
                  <Link href="/custom-order">Request Custom Order</Link>
                </Button>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {visibleProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-5 rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 shadow-sm sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/shop/${product.slug}`}
                    className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl sm:h-36 sm:w-32"
                  >
                    <Image
                      src={product.images[0] || "/products/sample-tote/main.svg"}
                      alt={product.title}
                      fill
                      className="object-cover"
                    />
                  </Link>
                  <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline">
                        {product.category.replace("-", " & ")}
                      </Badge>
                      {product.featured && (
                        <Badge variant="caramel">Atelier Pick</Badge>
                      )}
                    </div>
                    <Link href={`/shop/${product.slug}`}>
                      <h3 className="font-display text-xl font-medium hover:text-[var(--primary)]">
                        {product.title}
                      </h3>
                    </Link>
                    <p className="text-sm text-[var(--muted)]">
                      {product.description}
                    </p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
                    <span className="font-display text-xl font-semibold">
                      {formatPrice(product.price)}
                    </span>
                    <Button
                      size="sm"
                      variant="primary"
                      disabled={product.stock <= 0}
                      onClick={() => {
                        addItem({
                          productId: product.id,
                          slug: product.slug,
                          title: product.title,
                          price: product.price,
                          qty: 1,
                          image:
                            product.images[0] || "/products/sample-tote/main.svg",
                          stock: product.stock,
                        });
                        toast.success(`Added ${product.title} to your bag`);
                      }}
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {product.stock > 0 ? "Add to Bag" : "Sold Out"}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {visibleCount < filtered.length && (
            <div className="mt-10 text-center">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setVisibleCount((c) => c + 6)}
              >
                Load More Pieces ({filtered.length - visibleCount} remaining)
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 h-full w-80 max-w-full overflow-y-auto bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="font-display text-xl font-medium">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
