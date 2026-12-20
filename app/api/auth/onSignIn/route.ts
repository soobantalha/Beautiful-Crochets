import { NextResponse } from "next/server";
import {
  adminAuth,
  adminDb,
  adminInitError,
  isAdminConfigured,
} from "@/lib/firebase/admin";
import { trackSheetActivity } from "@/lib/sheets";
import type { UserProfile, UserRole } from "@/types";

export async function POST(request: Request) {
  if (!isAdminConfigured || !adminAuth || !adminDb) {
    return NextResponse.json(
      {
        error:
          adminInitError ||
          "Firebase Admin SDK is not configured on the server. Check FIREBASE_ADMIN_* variables in Vercel.",
      },
      { status: 503 }
    );
  }

  try {
    const authHeader = request.headers.get("authorization") || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return NextResponse.json({ error: "Missing ID token" }, { status: 401 });
    }

    const decoded = await adminAuth.verifyIdToken(token);
    const body = await request.json().catch(() => ({}));
    const fallbackName =
      typeof body?.fallbackName === "string" ? body.fallbackName.trim() : "";
    const deviceId =
      typeof body?.deviceId === "string" ? body.deviceId.trim() : "";

    const email = (decoded.email || "").trim().toLowerCase();
    const superAdminEmails = [
      process.env.SUPER_ADMIN_1_EMAIL,
      process.env.SUPER_ADMIN_2_EMAIL,
    ]
      .filter((e): e is string => Boolean(e && e.trim()))
      .map((e) => e.trim().replace(/^["']|["']$/g, "").toLowerCase());

    const isSuperAdminEmail = Boolean(email && superAdminEmails.includes(email));

    const userRef = adminDb.collection("users").doc(decoded.uid);
    const snap = await userRef.get();
    const now = new Date().toISOString();

    let profile: UserProfile;

    if (!snap.exists) {
      const role: UserRole = isSuperAdminEmail ? "super_admin" : "customer";
      profile = {
        uid: decoded.uid,
        name: decoded.name || fallbackName || "",
        email,
        photoURL: decoded.picture || "",
        role,
        phone: "",
        addresses: [],
        trustedDevices: [],
        createdAt: now,
        updatedAt: now,
      };
      await userRef.set(profile);
    } else {
      const existing = snap.data() as Partial<UserProfile>;
      const nextRole: UserRole = isSuperAdminEmail
        ? "super_admin"
        : existing.role || "customer";

      const updates: Partial<UserProfile> = {
        email: email || existing.email || "",
        photoURL: decoded.picture || existing.photoURL || "",
        role: nextRole,
        updatedAt: now,
      };

      if (!existing.name && (decoded.name || fallbackName)) {
        updates.name = decoded.name || fallbackName;
      }

      await userRef.set(updates, { merge: true });
      profile = {
        uid: decoded.uid,
        name: updates.name ?? existing.name ?? "",
        email: updates.email ?? email,
        photoURL: updates.photoURL ?? "",
        role: nextRole,
        phone: existing.phone || "",
        addresses: existing.addresses || [],
        trustedDevices: existing.trustedDevices || [],
        createdAt: existing.createdAt || now,
        updatedAt: now,
      };
    }

    const isAdminUser =
      profile.role === "admin" || profile.role === "super_admin";
    const deviceTrusted = isAdminUser
      ? Boolean(deviceId && profile.trustedDevices?.includes(deviceId))
      : true;

    trackSheetActivity({
      userId: profile.uid,
      name: profile.name || "Signed-in User",
      email: profile.email,
      phone: profile.phone || "—",
      role: profile.role,
      whatUsed: "Google Sign-In",
      device: deviceId || "Web",
    }).catch(() => {});

    return NextResponse.json({ profile, deviceTrusted });
  } catch (error) {
    console.error("[/api/auth/onSignIn] Error:", error);
    const msg =
      error instanceof Error ? error.message : "Authentication verification failed";
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
