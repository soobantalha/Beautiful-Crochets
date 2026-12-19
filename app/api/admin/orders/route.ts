import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { sendOrderEmailViaSheet, syncOrderToSheet } from "@/lib/sheets";
import { sendEmail } from "@/lib/email";
import type { Order } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ orders: [] });
  }

  const snap = await adminDb.collection("orders").get();
  const orders = snap.docs
    .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, "id">) }))
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));

  return NextResponse.json({ orders });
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
  const { orderId, status, paymentStatus, trackingNumber, adminNotes, declineReason } =
    body;

  if (!orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const orderRef = adminDb.collection("orders").doc(orderId);
  const existingSnap = await orderRef.get();
  if (!existingSnap.exists) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  const existing = existingSnap.data() as Order;

  const now = new Date().toISOString();
  const updates: Record<string, unknown> = { updatedAt: now };
  if (status) updates.status = status;
  if (paymentStatus) updates.paymentStatus = paymentStatus;
  if (typeof trackingNumber === "string") updates.trackingNumber = trackingNumber;
  if (typeof adminNotes === "string") updates.adminNotes = adminNotes;
  if (typeof declineReason === "string") updates.declineReason = declineReason;

  await orderRef.set(updates, { merge: true });

  const mergedStatus = status || existing.status;
  const itemsSummary = (existing.items || [])
    .map((i) => `${i.qty}x ${i.title}`)
    .join(", ");

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://beautifulcrochets.vercel.app";
  const statusUrl = `${siteUrl}/thank-you/${orderId}`;

  await Promise.all([
    logAdminActivity({
      adminUid: admin.uid,
      adminEmail: admin.email,
      action:
        status === "accepted"
          ? "ACCEPT_ORDER"
          : status === "declined"
            ? "DECLINE_ORDER"
            : "UPDATE_ORDER",
      target: orderId,
      details: `Order ${existing.orderNumber} status=${mergedStatus}${declineReason ? ` (${declineReason})` : ""}`,
    }),
    syncOrderToSheet({
      orderId,
      orderNumber: existing.orderNumber,
      userId: existing.userId,
      customerName: existing.shippingAddress?.fullName || "—",
      email: existing.userEmail || "—",
      phone: existing.shippingAddress?.phone || "—",
      itemsSummary,
      totalDollars: Number(((existing.total || 0) / 100).toFixed(2)),
      status: mergedStatus,
      location: `${existing.shippingAddress?.city || ""}, ${existing.shippingAddress?.country || ""}`,
      notes: declineReason || adminNotes || existing.notes || "",
      updatedAt: now,
    }),
    existing.userEmail && (status === "accepted" || status === "declined" || status === "shipped")
      ? sendOrderEmailViaSheet({
          to: existing.userEmail,
          subject: `Order ${existing.orderNumber} Update: ${mergedStatus.replace("_", " ").toUpperCase()} | Beautiful Crochets`,
          message:
            status === "accepted"
              ? `Wonderful news! Your Beautiful Crochets order <strong>${existing.orderNumber}</strong> has been <strong>Accepted</strong> by our atelier and is now moving into processing. Our team will connect with you on WhatsApp (${existing.shippingAddress?.phone}).<br/><br/>Track live status: <a href="${statusUrl}">${statusUrl}</a>`
              : status === "declined"
                ? `Update on your order <strong>${existing.orderNumber}</strong>: Our studio had to decline this request at the moment.${declineReason ? `<br/>Reason: <em>${declineReason}</em>` : ""}<br/><br/>Please reply or message us on WhatsApp so we can suggest an alternative piece.`
                : `Your order <strong>${existing.orderNumber}</strong> is now <strong>${mergedStatus.toUpperCase()}</strong>.${trackingNumber ? ` Tracking #: <strong>${trackingNumber}</strong>.` : ""}<br/><br/>View order: <a href="${statusUrl}">${statusUrl}</a>`,
        })
      : Promise.resolve(false),
    existing.userEmail && (status === "accepted" || status === "declined")
      ? sendEmail({
          to: existing.userEmail,
          subject: `Order ${existing.orderNumber} ${status.toUpperCase()} | Beautiful Crochets`,
          html: `<p>Your order <strong>${existing.orderNumber}</strong> is now <strong>${status.toUpperCase()}</strong>. View live status at <a href="${statusUrl}">${statusUrl}</a>.</p>`,
        })
      : Promise.resolve({ sent: false }),
  ]).catch(() => {});

  return NextResponse.json({ ok: true });
}
