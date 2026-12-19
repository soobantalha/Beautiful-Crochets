import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { customOrderSchema } from "@/lib/validators";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = customOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid custom order request" },
        { status: 400 }
      );
    }

    if (!isAdminConfigured || !adminDb) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const user = await verifyRequestUser(request).catch(() => null);
    const now = new Date().toISOString();

    const docRef = await adminDb.collection("customOrders").add({
      userId: user?.uid || null,
      ...parsed.data,
      status: "new",
      createdAt: now,
      updatedAt: now,
    });

    await sendEmail({
      to: parsed.data.email,
      subject: "We received your Bespoke Commission Request | Beautiful Crochets",
      html: `<p>Dear ${parsed.data.name},</p><p>Thank you for submitting your custom ${parsed.data.productType} request. Our studio artisans will review your color palette and timeline and reply within 48 hours.</p>`,
    });

    return NextResponse.json({ id: docRef.id, ok: true });
  } catch (error) {
    console.error("[/api/custom-order] Error:", error);
    return NextResponse.json(
      { error: "Failed to submit custom order" },
      { status: 500 }
    );
  }
}
