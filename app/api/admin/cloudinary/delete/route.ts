import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/firebase/admin";
import { deleteFromCloudinary } from "@/lib/cloudinary/server";

export async function POST(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json().catch(() => ({}));
  const url = typeof body?.url === "string" ? body.url : "";
  if (!url) {
    return NextResponse.json({ deleted: false, reason: "Missing url" });
  }

  const result = await deleteFromCloudinary(url);
  return NextResponse.json(result);
}
