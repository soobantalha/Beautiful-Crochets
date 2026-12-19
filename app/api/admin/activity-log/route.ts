import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, requireAdmin } from "@/lib/firebase/admin";
import type { ActivityLog } from "@/types";

export async function GET(request: Request) {
  const superAdmin = await requireAdmin(request, { superAdminOnly: true });
  if (!superAdmin) {
    return NextResponse.json(
      { error: "Only Super Admins can view the activity log." },
      { status: 403 }
    );
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ logs: [] });
  }

  const snap = await adminDb
    .collection("activityLog")
    .orderBy("createdAt", "desc")
    .limit(100)
    .get();

  const logs = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<ActivityLog, "id">),
  }));

  return NextResponse.json({ logs });
}
