import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import type { Review } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ reviews: [] });
  }

  const snap = await adminDb.collection("reviews").get();
  const reviews = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Review, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ reviews });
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
  const { id, isApproved } = body;
  if (!id) {
    return NextResponse.json({ error: "Missing review id" }, { status: 400 });
  }

  await adminDb
    .collection("reviews")
    .doc(id)
    .set({ isApproved: Boolean(isApproved) }, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: isApproved ? "APPROVE_REVIEW" : "REJECT_REVIEW",
    target: id,
    details: `Set review isApproved=${Boolean(isApproved)}`,
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await adminDb.collection("reviews").doc(id).delete();

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "DELETE_REVIEW",
    target: id,
    details: `Deleted review ${id}`,
  });

  return NextResponse.json({ ok: true });
}
