import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { trackSheetActivity } from "@/lib/sheets";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const user = await verifyRequestUser(request).catch(() => null);

    const whatUsed =
      typeof body?.whatUsed === "string"
        ? body.whatUsed.slice(0, 120)
        : "Browse";
    const guestName =
      typeof body?.guestName === "string" ? body.guestName.trim() : "";
    const visitorId =
      typeof body?.visitorId === "string" ? body.visitorId.trim() : "";
    const orderId =
      typeof body?.orderId === "string" ? body.orderId : undefined;
    const orderStatus =
      typeof body?.orderStatus === "string" ? body.orderStatus : undefined;
    const device =
      typeof body?.device === "string" ? body.device.slice(0, 80) : "Web";
    const phone =
      typeof body?.phone === "string" ? body.phone.trim() : "";

    // Only log when we have an active signed-in user or named guest
    if (!user && !guestName) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    const effectiveId = user?.uid || visitorId || `guest_${guestName.toLowerCase().replace(/\W+/g, "_")}`;
    const displayName = user?.name || guestName || "Guest";
    const email = user?.email || "";
    const role = user?.role || "visitor";
    const now = new Date().toISOString();

    // Update short live visitor feed in Firestore for Admin Dashboard
    if (isAdminConfigured && adminDb) {
      try {
        const ref = adminDb.collection("visitorLogs").doc(effectiveId);
        const snap = await ref.get();
        const prev = snap.exists ? snap.data() : null;
        const prevPages: string[] = Array.isArray(prev?.recentPages)
          ? prev.recentPages
          : [];
        const pageLabel = whatUsed.replace(/^Visited\s+/i, "");
        const updatedPages = [
          pageLabel,
          ...prevPages.filter((p) => p !== pageLabel),
        ].slice(0, 8);

        await ref.set(
          {
            visitorId: user ? (visitorId || user.uid) : effectiveId,
            name: displayName,
            email: email || prev?.email || "",
            phone: phone || prev?.phone || "",
            role,
            lastAction: whatUsed,
            recentPages: updatedPages,
            visitCount: Number(prev?.visitCount || 0) + 1,
            device: device || prev?.device || "Web",
            lastSeenAt: now,
            createdAt: prev?.createdAt || now,
          },
          { merge: true }
        );
      } catch (err) {
        console.error("[/api/track] Firestore visitorLog write failed:", err);
      }
    }

    // Sync full event to Google Sheets
    await trackSheetActivity({
      userId: user?.uid || visitorId || effectiveId,
      name: displayName,
      email: email || "—",
      phone: phone || "—",
      role,
      whatUsed,
      orderId,
      orderStatus,
      device,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
