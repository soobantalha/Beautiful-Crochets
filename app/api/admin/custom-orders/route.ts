import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import type { CustomOrder } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ customOrders: [] });
  }

  const snap = await adminDb.collection("customOrders").get();
  const customOrders = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<CustomOrder, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ customOrders });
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
  const { id, status } = body;
  if (!id || !["new", "in_progress", "done"].includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  await adminDb
    .collection("customOrders")
    .doc(id)
    .set({ status, updatedAt: new Date().toISOString() }, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "UPDATE_CUSTOM_ORDER",
    target: id,
    details: `Moved custom order to "${status}"`,
  });

  return NextResponse.json({ ok: true });
}
