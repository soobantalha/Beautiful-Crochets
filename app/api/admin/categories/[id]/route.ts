import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { categorySchema } from "@/lib/validators";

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
  const doc = await adminDb.collection("categories").doc(id).get();
  if (!doc.exists) {
    return NextResponse.json({ error: "Category not found" }, { status: 404 });
  }

  return NextResponse.json({ category: { id: doc.id, ...doc.data() } });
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
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data" },
      { status: 400 }
    );
  }

  await adminDb
    .collection("categories")
    .doc(id)
    .set({ ...parsed.data, updatedAt: new Date().toISOString() }, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "UPDATE_CATEGORY",
    target: id,
    details: `Updated category "${parsed.data.name}"`,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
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
  await adminDb.collection("categories").doc(id).delete();

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "DELETE_CATEGORY",
    target: id,
    details: `Deleted category ${id}`,
  });

  return NextResponse.json({ ok: true });
}
