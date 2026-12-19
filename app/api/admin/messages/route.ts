import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { sendEmail } from "@/lib/email";
import type { ContactMessage } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ messages: [] });
  }

  const snap = await adminDb.collection("messages").get();
  const messages = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<ContactMessage, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ messages });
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
  const { messageId, isRead, replyBody } = body;
  if (!messageId) {
    return NextResponse.json({ error: "Missing messageId" }, { status: 400 });
  }

  const msgRef = adminDb.collection("messages").doc(messageId);
  const msgSnap = await msgRef.get();
  if (!msgSnap.exists) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const msgData = msgSnap.data() as ContactMessage;

  const updates: Record<string, unknown> = {};
  if (typeof isRead === "boolean") updates.isRead = isRead;
  if (typeof replyBody === "string" && replyBody.trim()) {
    updates.replyBody = replyBody.trim();
    updates.repliedAt = new Date().toISOString();
    updates.isRead = true;

    await sendEmail({
      to: msgData.email,
      subject: `Re: ${msgData.subject} — Beautiful Crochets`,
      html: `<p>Dear ${msgData.name},</p><p>${replyBody.trim()}</p><p>Warmly,<br/>Beautiful Crochets Studio</p>`,
    });
  }

  await msgRef.set(updates, { merge: true });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: replyBody ? "REPLY_MESSAGE" : "UPDATE_MESSAGE",
    target: messageId,
    details: replyBody
      ? `Replied to ${msgData.email}`
      : `Marked message read=${updates.isRead}`,
  });

  return NextResponse.json({ ok: true });
}
