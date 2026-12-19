import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { productSchema } from "@/lib/validators";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const doc = await adminDb.collection("products").doc(id).get();
  if (!doc.exists) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product: { id: doc.id, ...doc.data() } });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  const body = await request.json();

  // Support quick partial updates (stock, featured, isActive) or full edit
  const isPartialQuickUpdate =
    Object.keys(body).length <= 2 &&
    ("stock" in body || "featured" in body || "isActive" in body) &&
    !("title" in body);

  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };

  if (isPartialQuickUpdate) {
    if ("stock" in body) updates.stock = Math.max(0, Number(body.stock) || 0);
    if ("featured" in body) updates.featured = Boolean(body.featured);
    if ("isActive" in body) updates.isActive = Boolean(body.isActive);
  } else {
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product data" },
        { status: 400 }
      );
    }
    Object.assign(updates, parsed.data);
  }

  await adminDb.collection("products").doc(id).set(updates, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "UPDATE_PRODUCT",
    target: id,
    details: `Updated product fields: ${Object.keys(updates).join(", ")}`,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const superAdmin = await requireAdmin(request, { superAdminOnly: true });
  if (!superAdmin) {
    return NextResponse.json(
      { error: "Only Super Admins may permanently delete products." },
      { status: 403 }
    );
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { id } = await context.params;
  await adminDb.collection("products").doc(id).delete();

  await logAdminActivity({
    adminUid: superAdmin.uid,
    adminEmail: superAdmin.email,
    action: "DELETE_PRODUCT",
    target: id,
    details: `Permanently deleted product ${id}`,
  });

  return NextResponse.json({ ok: true });
}
