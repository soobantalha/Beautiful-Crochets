import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, verifyRequestUser } from "@/lib/firebase/admin";
import { reviewSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const user = await verifyRequestUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "Please sign in with Google to submit a review." },
      { status: 401 }
    );
  }

  if (!isAdminConfigured || !adminDb) {
    return NextResponse.json(
      { error: "Database is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = reviewSchema.safeParse({
      rating: Number(body.rating),
      title: body.title,
      body: body.body,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const productId = String(body.productId || "");
    if (!productId) {
      return NextResponse.json({ error: "Missing productId" }, { status: 400 });
    }

    const docRef = await adminDb.collection("reviews").add({
      productId,
      productTitle: String(body.productTitle || ""),
      userId: user.uid,
      userName: user.name || "Verified Collector",
      rating: parsed.data.rating,
      title: parsed.data.title,
      body: parsed.data.body,
      isApproved: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ id: docRef.id, ok: true });
  } catch (error) {
    console.error("[/api/reviews] Error:", error);
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 }
    );
  }
}
