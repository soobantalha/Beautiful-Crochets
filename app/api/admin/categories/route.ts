import { NextResponse } from "next/server";
import {
  adminDb,
  isAdminConfigured,
  logAdminActivity,
  requireAdmin,
} from "@/lib/firebase/admin";
import { categorySchema } from "@/lib/validators";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types";

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ categories: [] });
  }

  const snap = await adminDb.collection("categories").orderBy("name").get();
  const categories = snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Category, "id">),
  }));

  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json({ error: "Not configured" }, { status: 503 });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse({
    ...body,
    slug: body.slug ? slugify(body.slug) : slugify(body.name || ""),
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid category data" },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();
  const docRef = await adminDb.collection("categories").add({
    ...parsed.data,
    createdAt: now,
    updatedAt: now,
  });

  await logAdminActivity({
    adminUid: admin.uid,
    adminEmail: admin.email,
    action: "CREATE_CATEGORY",
    target: docRef.id,
    details: `Created category "${parsed.data.name}"`,
  });

  return NextResponse.json({ id: docRef.id, ok: true });
}
