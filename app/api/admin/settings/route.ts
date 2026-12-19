import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { getSiteSettings } from "@/lib/catalog";
import { siteSettingsSchema } from "@/lib/validators";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const settings = await getSiteSettings();
  return NextResponse.json({ settings });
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
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid settings" },
      { status: 400 }
    );
  }

  await adminDb
    .collection("settings")
    .doc("site")
    .set(
      { ...parsed.data, updatedAt: new Date().toISOString() },
      { merge: true }
    );

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "UPDATE_SITE_SETTINGS",
    target: "settings/site",
    details: `Updated site settings (payment=${parsed.data.paymentMethodEnabled})`,
  });

  return NextResponse.json({ ok: true });
}
