"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Category, Product } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { slugify } from "@/lib/utils";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";

export function ProductForm({ initialProduct }: { initialProduct?: Product }) {
  const router = useRouter();
  const { getIdToken } = useAuth();
  const isEditing = Boolean(initialProduct);

  const [categories, setCategories] = useState<Category[]>([]);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState(initialProduct?.title || "");
  const [slug, setSlug] = useState(initialProduct?.slug || "");
  const [priceInr, setPriceInr] = useState(
    initialProduct?.price != null && initialProduct.price > 0
      ? String(initialProduct.price / 100)
      : ""
  );
  const [compareDollars, setCompareDollars] = useState(
    initialProduct?.compareAtPrice
      ? String(initialProduct.compareAtPrice / 100)
      : ""
  );
  const [stock, setStock] = useState(
    initialProduct ? String(initialProduct.stock) : "10"
  );
  const [sku, setSku] = useState(initialProduct?.sku || "BC-NEW-001");
  const [category, setCategory] = useState(
    initialProduct?.category || "bags-totes"
  );
  const [tagsInput, setTagsInput] = useState(
    initialProduct?.tags?.join(", ") || "handmade, cotton"
  );
  const [materials, setMaterials] = useState(
    initialProduct?.materials || "100% Organic Mercerized Cotton"
  );
  const [care, setCare] = useState(
    initialProduct?.care ||
      "Hand wash cold with mild soap; reshape and dry flat."
  );
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [longDescription, setLongDescription] = useState(
    initialProduct?.longDescription || ""
  );
  const [images, setImages] = useState<string[]>(initialProduct?.images || []);
  const [featured, setFeatured] = useState(initialProduct?.featured || false);
  const [isActive, setIsActive] = useState(
    initialProduct ? initialProduct.isActive : true
  );

  useEffect(() => {
    async function loadCategories() {
      const token = await getIdToken();
      const res = await fetch("/api/admin/categories", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      if (res.ok) {
        const data = await res.json();
        if (data.categories?.length) {
          setCategories(data.categories);
          if (!initialProduct) {
            setCategory(data.categories[0].slug);
          }
        }
      }
    }
    loadCategories();
  }, [getIdToken, initialProduct]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing) {
      setSlug(slugify(val));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please upload or choose at least one product image.");
      return;
    }

    setSaving(true);
    try {
      const token = await getIdToken();
      const payload = {
        title,
        slug: slug || slugify(title),
        price:
          priceInr.trim() !== "" && Number(priceInr) > 0
            ? Math.round(Number(priceInr) * 100)
            : null,
        compareAtPrice:
          compareDollars.trim() !== "" && Number(compareDollars) > 0
            ? Math.round(Number(compareDollars) * 100)
            : null,
        stock: Math.max(0, Number(stock) || 0),
        sku,
        category,
        tags: tagsInput
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        materials,
        care,
        description,
        longDescription: longDescription || description,
        images,
        featured,
        isActive,
      };

      const url = isEditing
        ? `/api/admin/products/${initialProduct!.id}`
        : "/api/admin/products";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save product");

      toast.success(isEditing ? "Product updated!" : "Product published!");
      router.push("/admin/products");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save product"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-4xl">
      {/* Images */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-xl font-medium">Product Photos</h2>
        <ImageUploader
          value={images}
          onChange={setImages}
          multiple={true}
          folder="products"
        />
      </div>

      {/* Core Info */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-5">
        <h2 className="font-display text-xl font-medium">Details & Pricing</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-title">Product Title</Label>
            <Input
              id="p-title"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Heirloom Sunburst Market Tote"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-slug">URL Slug</Label>
            <Input
              id="p-slug"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="space-y-1.5">
            <Label htmlFor="p-price">Price (₹ INR — Optional)</Label>
            <Input
              id="p-price"
              type="number"
              step="1"
              min="0"
              placeholder="Leave blank for Price on Request"
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-compare">Compare At (₹)</Label>
            <Input
              id="p-compare"
              type="number"
              step="0.01"
              value={compareDollars}
              onChange={(e) => setCompareDollars(e.target.value)}
              placeholder="Optional"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-stock">Stock Qty</Label>
            <Input
              id="p-stock"
              type="number"
              min="0"
              required
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-sku">SKU</Label>
            <Input
              id="p-sku"
              required
              value={sku}
              onChange={(e) => setSku(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-cat">Category</Label>
            <select
              id="p-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 text-sm"
            >
              {categories.length > 0 ? (
                categories.map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="bags-totes">Bags & Totes</option>
                  <option value="cardigans-apparel">Cardigans & Apparel</option>
                  <option value="blankets-throws">Blankets & Throws</option>
                  <option value="floral-bouquets">Floral Bouquets</option>
                  <option value="amigurumi">Amigurumi Keepsakes</option>
                  <option value="home-accessories">Home & Accessories</option>
                </>
              )}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-tags">Tags (comma-separated)</Label>
            <Input
              id="p-tags"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="bestseller, cotton, heirloom"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="p-desc">Short Card Description</Label>
          <Textarea
            id="p-desc"
            rows={2}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="p-long">Editorial Story & Details</Label>
          <Textarea
            id="p-long"
            rows={4}
            value={longDescription}
            onChange={(e) => setLongDescription(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="p-mat">Materials</Label>
            <Input
              id="p-mat"
              required
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-care">Care Instructions</Label>
            <Input
              id="p-care"
              required
              value={care}
              onChange={(e) => setCare(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-8 pt-2">
          <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
            <Switch checked={isActive} onCheckedChange={setIsActive} />
            Active on Storefront
          </label>
          <label className="flex items-center gap-3 text-sm font-medium cursor-pointer">
            <Switch checked={featured} onCheckedChange={setFeatured} />
            Featured Atelier Pick
          </label>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving
            ? "Saving..."
            : isEditing
              ? "Save Changes"
              : "Publish Product"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
