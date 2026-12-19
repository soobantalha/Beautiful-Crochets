import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";

export async function GET(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ orders: [] });
  }

  try {
    const snap = await adminDb
      .collection("orders")
      .where("userId", "==", user.uid)
      .get();

    const orders = snap.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a: Record<string, unknown>, b: Record<string, unknown>) =>
        String(b.createdAt || "").localeCompare(String(a.createdAt || ""))
      );

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("[/api/account/profile GET] Error:", error);
    return NextResponse.json(
      { error: "Failed to load orders" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  try {
    const body = await request.json();
    const updates: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };

    if (typeof body.name === "string" && body.name.trim()) {
      updates.name = body.name.trim();
    }
    if (typeof body.phone === "string") {
      updates.phone = body.phone.trim();
    }
    if (Array.isArray(body.addresses)) {
      updates.addresses = body.addresses;
    }

    await adminDb
      .collection("users")
      .doc(user.uid)
      .set(updates, { merge: true });

    const snap = await adminDb.collection("users").doc(user.uid).get();
    return NextResponse.json({ profile: { uid: snap.id, ...snap.data() } });
  } catch (error) {
    console.error("[/api/account/profile PATCH] Error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
