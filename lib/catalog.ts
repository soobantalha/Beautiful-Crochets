import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_REVIEWS,
} from "@/lib/seed-data";
import type { Category, Product, Review, SiteSettings } from "@/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isAdminConfigured || !adminDb) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const snap = await adminDb.collection("settings").doc("site").get();
    if (!snap.exists) return DEFAULT_SITE_SETTINGS;
    return { ...DEFAULT_SITE_SETTINGS, ...(snap.data() as Partial<SiteSettings>) };
  } catch (error) {
    console.error("[Catalog] Failed to load site settings:", error);
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getCategories(): Promise<Category[]> {
  if (!isAdminConfigured || !adminDb) {
    return SEED_CATEGORIES;
  }

  try {
    const snap = await adminDb.collection("categories").orderBy("name").get();
    if (snap.empty) return SEED_CATEGORIES;
    return snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Category, "id">),
    }));
  } catch (error) {
    console.error("[Catalog] Failed to load categories:", error);
    return SEED_CATEGORIES;
  }
}

export async function getProducts(options?: {
  activeOnly?: boolean;
  featuredOnly?: boolean;
  category?: string;
}): Promise<Product[]> {
  const { activeOnly = true, featuredOnly = false, category } = options || {};

  if (!isAdminConfigured || !adminDb) {
    return SEED_PRODUCTS.filter((p) => {
      if (activeOnly && !p.isActive) return false;
      if (featuredOnly && !p.featured) return false;
      if (category && p.category !== category) return false;
      return true;
    });
  }

  try {
    const snap = await adminDb.collection("products").get();
    if (snap.empty) {
      return SEED_PRODUCTS.filter((p) => {
        if (activeOnly && !p.isActive) return false;
        if (featuredOnly && !p.featured) return false;
        if (category && p.category !== category) return false;
        return true;
      });
    }

    const items = snap.docs.map((doc) => ({
      id: doc.id,
      ...(doc.data() as Omit<Product, "id">),
    }));

    return items
      .filter((p) => {
        if (activeOnly && !p.isActive) return false;
        if (featuredOnly && !p.featured) return false;
        if (category && p.category !== category) return false;
        return true;
      })
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch (error) {
    console.error("[Catalog] Failed to load products:", error);
    return SEED_PRODUCTS;
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isAdminConfigured || !adminDb) {
    return SEED_PRODUCTS.find((p) => p.slug === slug) || null;
  }

  try {
    const snap = await adminDb
      .collection("products")
      .where("slug", "==", slug)
      .limit(1)
      .get();

    if (snap.empty) {
      return SEED_PRODUCTS.find((p) => p.slug === slug) || null;
    }

    const doc = snap.docs[0];
    return {
      id: doc.id,
      ...(doc.data() as Omit<Product, "id">),
    };
  } catch (error) {
    console.error("[Catalog] Failed to load product by slug:", error);
    return SEED_PRODUCTS.find((p) => p.slug === slug) || null;
  }
}

export async function getApprovedReviews(productId: string): Promise<Review[]> {
  if (!isAdminConfigured || !adminDb) {
    return SEED_REVIEWS.filter((r) => r.productId === productId && r.isApproved);
  }

  try {
    const snap = await adminDb
      .collection("reviews")
      .where("productId", "==", productId)
      .where("isApproved", "==", true)
      .get();

    if (snap.empty) {
      return SEED_REVIEWS.filter(
        (r) => r.productId === productId && r.isApproved
      );
    }

    return snap.docs
      .map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<Review, "id">),
      }))
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  } catch (error) {
    console.error("[Catalog] Failed to load reviews:", error);
    return SEED_REVIEWS.filter((r) => r.productId === productId && r.isApproved);
  }
}
