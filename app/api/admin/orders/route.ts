import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import type { Order } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ orders: [] });
  }

  const snap = await adminDb.collection("orders").get();
  const orders = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ orders });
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
  const { orderId, status, paymentStatus, trackingNumber, adminNotes } = body;

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    updatedAt: new Date().toISOString(),
  };
  if (status) updates.status = status;
  if (paymentStatus) updates.paymentStatus = paymentStatus;
  if (typeof trackingNumber === "string") updates.trackingNumber = trackingNumber;
  if (typeof adminNotes === "string") updates.adminNotes = adminNotes;

  await adminDb.collection("orders").doc(orderId).set(updates, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "UPDATE_ORDER",
    target: orderId,
    details: `Order updated: status=${status || "unchanged"}, tracking=${trackingNumber || "-"}`,
  });

  return NextResponse.json({ ok: true });
}
