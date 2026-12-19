import { NextResponse } from "next/server";
import { z } from "zod";
import { adminDb, isAdminConfigured } from "@/lib/firebase/admin";

const schema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 }
      );
    }

    if (!isAdminConfigured || !adminDb) {
      return NextResponse.json({ ok: true });
    }

    const normalized = parsed.data.email.trim().toLowerCase();
    const existing = await adminDb
      .collection("newsletter")
      .where("email", "==", normalized)
      .limit(1)
      .get();

    if (existing.empty) {
      await adminDb.collection("newsletter").add({
        email: normalized,
        createdAt: new Date().toISOString(),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[/api/newsletter] Error:", error);
    return NextResponse.json(
      { error: "Unable to subscribe" },
      { status: 500 }
    );
  }
}
