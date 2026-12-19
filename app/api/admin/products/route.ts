import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { productSchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import type { Product } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ products: [] });
  }

  const snap = await adminDb.collection("products").get();
  const products = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Product, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json();
  const parsed = productSchema.safeParse({
    ...body,
    slug: body.slug ? slugify(body.slug) : slugify(body.title || ""),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid product data" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const docRef = await adminDb.collection("products").add({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "CREATE_PRODUCT",
    target: docRef.id,
    details: `Created product "${parsed.data.title}"`,
  });

  return NextResponse.json({ id: docRef.id, ok: true });
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json();
  const ids: string[] = Array.isArray(body.ids) ? body.ids : [];
  const isActive = Boolean(body.isActive);

  if (ids.length === 0) {
    return NextResponse.json({ error: "No product IDs selected" }, { status: 400 });
  }

  const batch = adminDb.batch();
  const now = new Date().toISOString();
  for (const id of ids) {
    batch.update(adminDb.collection("products").doc(id), {
      isActive,
      updatedAt: now,
    });
  }
  await batch.commit();

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: isActive ? "BULK_ACTIVATE_PRODUCTS" : "BULK_DEACTIVATE_PRODUCTS",
    target: `${ids.length} products`,
    details: `Updated ${ids.length} products to isActive=${isActive}`,
  });

  return NextResponse.json({ ok: true });
}
