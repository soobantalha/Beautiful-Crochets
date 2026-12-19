import crypto from "crypto";
import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  verifyRequestUser,
} from "@/lib/firebase/admin";
import { logSecurityToSheet } from "@/lib/sheets";

function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex");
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
  const code = typeof body?.code === "string" ? body.code.trim() : "";

  if (!deviceId || !/^\d{6}$/.test(code)) {
    return NextResponse.json(
      { error: "Please enter the 6-digit numeric verification code." },
      { status: 400 }
    );
  }

  const docId = `${user.uid}_${deviceId}`;
  const otpRef = adminDb.collection("adminOtps").doc(docId);
  const otpSnap = await otpRef.get();

  if (!otpSnap.exists) {
    return NextResponse.json(
      { error: "No pending verification code found. Please request a new code." },
      { status: 400 }
    );
  }

  const record = otpSnap.data()!;
  if (Date.now() > Number(record.expiresAt || 0)) {
    await otpRef.delete();
    return NextResponse.json(
      { error: "This verification code has expired. Please request a new code." },
      { status: 400 }
    );
  }

  if (Number(record.attempts || 0) >= 5) {
    await otpRef.delete();
    return NextResponse.json(
      { error: "Too many incorrect attempts. Please request a fresh code." },
      { status: 429 }
    );
  }

  if (hashOtp(code) !== record.otpHash) {
    await otpRef.update({ attempts: FieldValue.increment(1) });
    return NextResponse.json(
      { error: "Incorrect verification code. Please check your email." },
      { status: 400 }
    );
  }

  // Verified! Trust this device on user profile
  await adminDb
    .collection("users")
    .doc(user.uid)
    .set(
      {
        trustedDevices: FieldValue.arrayUnion(deviceId),
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

  await otpRef.delete();

  await Promise.all([
    logAdminActivity({
      adminUid: user.uid,
      adminEmail: user.email,
      action: "ADMIN_NEW_DEVICE_VERIFIED",
      target: deviceId,
      details: `Verified new admin device via Email OTP`,
    }),
    logSecurityToSheet({
      adminEmail: user.email,
      deviceId,
      event: "DEVICE_VERIFIED",
      details: "Admin completed 6-digit Email OTP check on new device",
    }),
  ]);

  return NextResponse.json({ verified: true });
}
