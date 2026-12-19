"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { Category } from "@/types";
import { useAuth } from "@/components/providers/AuthProvider";
import { slugify } from "@/lib/utils";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

export function CategoryForm({
  initialCategory,
}: {
  initialCategory?: Category;
}) {
  const router = useRouter();
  const { getIdToken } = useAuth();
  const isEditing = Boolean(initialCategory);

  const [name, setName] = useState(initialCategory?.name || "");
  const [slug, setSlug] = useState(initialCategory?.slug || "");
  const [description, setDescription] = useState(
    initialCategory?.description || ""
  );
  const [images, setImages] = useState<string[]>(
    initialCategory?.image ? [initialCategory.image] : []
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!images[0]) {
      toast.error("Please upload or choose a category cover image.");
      return;
    }

    setSaving(true);
    try {
      const token = await getIdToken();
      const url = isEditing
        ? `/api/admin/categories/${initialCategory!.id}`
        : "/api/admin/categories";
      const method = isEditing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          slug: slug || slugify(name),
          description,
          image: images[0],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save category");

      toast.success(isEditing ? "Category updated!" : "Category created!");
      router.push("/admin/categories");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save category"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-6">
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4">
        <h2 className="font-display text-xl font-medium">Category Cover</h2>
        <ImageUploader
          value={images}
          onChange={setImages}
          multiple={false}
          folder="categories"
        />
      </div>

      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!isEditing) setSlug(slugify(e.target.value));
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cat-slug">Slug</Label>
            <Input
              id="cat-slug"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cat-desc">Description</Label>
          <Textarea
            id="cat-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" variant="primary" disabled={saving}>
          {saving ? "Saving..." : isEditing ? "Save Category" : "Create Category"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/categories")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
