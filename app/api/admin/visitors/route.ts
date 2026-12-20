import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, requireAdmin } from "@/lib/firebase/admin";
import type { VisitorLog } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ visitors: [] });
  }

  const snap = await adminDb
    .collection("visitorLogs")
    .orderBy("lastSeenAt", "desc")
    .limit(100)
    .get();

  const visitors = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<VisitorLog, "id">),
  }));

  return NextResponse.json({ visitors });
}
