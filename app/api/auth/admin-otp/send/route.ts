import crypto from "crypto";
import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { sendAdminOtpViaSheet } from "@/lib/sheets";
import { sendEmail } from "@/lib/email";

function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}

export async function POST(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user || (user.role !== "admin" && user.role !== "super_admin")) {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json(
      { error: "Firebase Admin SDK is not configured" },
      { status: 503 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const deviceId = typeof body?.deviceId === "string" ? body.deviceId.trim() : "";
  const deviceLabel =
    typeof body?.deviceLabel === "string"
      ? body.deviceLabel.slice(0, 100)
      : "Unknown Browser";

  if (!deviceId || deviceId.length < 8) {
    return NextResponse.json({ error: "Invalid device ID" }, { status: 400 });
  }

  // Check if already trusted
  const userSnap = await adminDb.collection("users").doc(user.uid).get();
  const trustedDevices: string[] = userSnap.data()?.trustedDevices || [];
  if (trustedDevices.includes(deviceId)) {
    return NextResponse.json({ trusted: true });
  }

  const code = String(crypto.randomInt(100000, 999999));
  const docId = `${user.uid}_${deviceId}`;

  await adminDb
    .collection("adminOtps")
    .doc(docId)
    .set({
      uid: user.uid,
      email: user.email,
      deviceId,
      otpHash: hashOtp(code),
      attempts: 0,
      expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      createdAt: new Date().toISOString(),
    });

  // Deliver via free Apps Script MailApp webhook and/or Resend
  const [sheetSent, resendResult] = await Promise.all([
    sendAdminOtpViaSheet({
      email: user.email,
      code,
      deviceId,
      deviceLabel,
    }),
    sendEmail({
      to: user.email,
      subject: `Beautiful Crochets Admin Verification Code: ${code}`,
      html: `<p>Your 6-digit admin verification code for <strong>${deviceLabel}</strong> is:</p><h2>${code}</h2><p>Expires in 10 minutes.</p>`,
    }),
  ]);

  if (!sheetSent && !resendResult.sent) {
    return NextResponse.json(
      {
        error:
          "No email sender configured yet. Deploy google-apps-script/code.gs and set GOOGLE_SHEET_WEBHOOK_URL in .env.local (or enable Resend).",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    sent: true,
    emailMasked: maskEmail(user.email),
  });
}
