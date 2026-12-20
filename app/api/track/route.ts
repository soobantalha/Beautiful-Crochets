import { NextResponse } from "next/server";
import { verifyRequestUser } from "@/lib/firebase/admin";
import { trackSheetActivity } from "@/lib/sheets";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const user = await verifyRequestUser(request).catch(() => null);

    const whatUsed =
      typeof body?.whatUsed === "string" ? body.whatUsed.slice(0, 120) : "Browse";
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

    // Only log when we have an active signed-in user or named guest
    if (!user && !guestName) {
      return NextResponse.json({ ok: true, skipped: true });
    }

    await trackSheetActivity({
      userId: user?.uid || visitorId || "guest",
      name: user?.name || guestName || "Guest",
      email: user?.email || "—",
      phone: typeof body?.phone === "string" ? body.phone : "—",
      role: user?.role || "visitor",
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
