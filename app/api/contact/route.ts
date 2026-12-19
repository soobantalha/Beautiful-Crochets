import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";
import { contactSchema } from "@/lib/validators";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid message" },
        { status: 400 }
      );
    }

    if (!isAdminConfigured || !adminDb) {
      return NextResponse.json(
        { error: "Database is not configured yet." },
        { status: 503 }
      );
    }

    const now = new Date().toISOString();
    const docRef = await adminDb.collection("messages").add({
      ...parsed.data,
      isRead: false,
      replyBody: "",
      createdAt: now,
    });

    await sendEmail({
      to: process.env.SUPER_ADMIN_1_EMAIL || "hello@beautifulcrochets.com",
      subject: `[Contact] ${parsed.data.subject} — ${parsed.data.name}`,
      html: `<p><strong>From:</strong> ${parsed.data.name} (${parsed.data.email})</p><p>${parsed.data.body}</p>`,
    });

    return NextResponse.json({ id: docRef.id, ok: true });
  } catch (error) {
    console.error("[/api/contact] Error:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
