import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const { orderId } = await context.params;
  const docSnap = await adminDb.collection("orders").doc(orderId).get();
  if (!docSnap.exists) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const data = docSnap.data();
  const isOwner = data?.userId === user.uid;
  const isAdmin = user.role === "admin" || user.role === "super_admin";

  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ order: { id: docSnap.id, ...data } });
}
