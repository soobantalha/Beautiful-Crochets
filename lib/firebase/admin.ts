import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import type { UserRole } from "@/types";

function cleanEnv(value: string | undefined): string {
  if (!value) return "";
  return value.trim().replace(/^["']|["']$/g, "");
}

function normalizePrivateKey(raw: string | undefined): string {
  const cleaned = cleanEnv(raw);
  if (!cleaned) return "";
  return cleaned.replace(/\\n/g, "\n");
}

const projectId = cleanEnv(process.env.FIREBASE_ADMIN_PROJECT_ID);
const clientEmail = cleanEnv(process.env.FIREBASE_ADMIN_CLIENT_EMAIL);
const privateKey = normalizePrivateKey(process.env.FIREBASE_ADMIN_PRIVATE_KEY);

export const isAdminConfigured = Boolean(
  projectId &&
    clientEmail &&
    privateKey &&
    projectId !== "your-project-id" &&
    !privateKey.includes("YOUR_PRIVATE_KEY_HERE") &&
    privateKey.includes("BEGIN PRIVATE KEY")
);

let adminApp: App | null = null;
let adminAuth: Auth | null = null;
let adminDb: Firestore | null = null;
let adminInitError: string | null = null;

if (isAdminConfigured) {
  try {
    adminApp = getApps().length
      ? getApps()[0]
      : initializeApp({
          credential: cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
    adminAuth = getAuth(adminApp);
    adminDb = getFirestore(adminApp);
  } catch (err) {
    adminInitError =
      err instanceof Error ? err.message : "Failed to initialize Firebase Admin SDK";
    console.error("[Firebase Admin] Initialization error:", adminInitError);
  }
} else if (projectId || clientEmail || privateKey) {
  adminInitError =
    "Firebase Admin environment variables are incomplete or FIREBASE_ADMIN_PRIVATE_KEY is missing BEGIN PRIVATE KEY.";
}

export { adminInitError };

export interface VerifiedRequestUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
}

export async function verifyRequestUser(
  request: Request
): Promise<VerifiedRequestUser | null> {
  if (!adminAuth || !adminDb) return null;

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) return null;

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const userDoc = await adminDb.collection("users").doc(decoded.uid).get();
    const userData = userDoc.data();

    return {
      uid: decoded.uid,
      email: decoded.email || userData?.email || "",
      name: userData?.name || decoded.name || "",
      role: (userData?.role as UserRole) || "customer",
    };
  } catch (error) {
    console.error("[Firebase Admin] Token verification failed:", error);
    return null;
  }
}

export async function requireAdmin(
  request: Request,
  options?: { superAdminOnly?: boolean }
): Promise<VerifiedRequestUser | null> {
  const user = await verifyRequestUser(request);
  if (!user) return null;

  if (options?.superAdminOnly) {
    return user.role === "super_admin" ? user : null;
  }

  return user.role === "admin" || user.role === "super_admin" ? user : null;
}

export async function logAdminActivity(params: {
  adminUid: string;
  adminEmail: string;
  action: string;
  target: string;
  details: string;
}) {
  if (!adminDb) return;
  try {
    await adminDb.collection("activityLog").add({
      ...params,
      createdAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("[ActivityLog] Failed to write log:", error);
  }
}

export { adminApp, adminAuth, adminDb };
