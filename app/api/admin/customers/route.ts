import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import type { Order, UserProfile, UserRole } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ customers: [] });
  }

  const [usersSnap, ordersSnap] = await Promise.all([
    adminDb.collection("users").get(),
    adminDb.collection("orders").get(),
  ]);

  const orders = ordersSnap.docs.map((d) => d.data() as Order);

  const customers = usersSnap.docs.map((doc) => {
    const user = { uid: doc.id, ...(doc.data() as Omit<UserProfile, "uid">) };
    const userOrders = orders.filter((o) => o.userId === user.uid);
    const totalSpent = userOrders
      .filter((o) => o.status !== "cancelled")
      .reduce((sum, o) => sum + (o.total || 0), 0);

    return {
      ...user,
      orderCount: userOrders.length,
      totalSpent,
    };
  });

  return NextResponse.json({ customers });
}

export async function PATCH(request: Request) {
  const superAdmin = await requireAdmin(request, { superAdminOnly: true });
  if (!superAdmin) {
    return NextResponse.json(
      { error: "Only Super Admins may manage admin roles." },
      { status: 403 }
    );
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json();
  const { uid, role } = body as { uid: string; role: UserRole };
  if (!uid || !["customer", "admin", "super_admin"].includes(role)) {
    return NextResponse.json({ error: "Invalid role payload" }, { status: 400 });
  }

  await adminDb
    .collection("users")
    .doc(uid)
    .set({ role, updatedAt: new Date().toISOString() }, { merge: true });

  await logAdminActivity({
    adminUid: superAdmin.uid,
    adminEmail: superAdmin.email,
    action: "CHANGE_USER_ROLE",
    target: uid,
    details: `Updated user ${uid} role to "${role}"`,
  });

  return NextResponse.json({ ok: true });
}
