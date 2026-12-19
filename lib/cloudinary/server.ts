import crypto from "crypto";

export function extractCloudinaryPublicId(url: string): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  try {
    const parts = url.split("/upload/");
    if (parts.length < 2) return null;
    // Strip optional transforms & version segment e.g. w_1200,q_auto,f_auto/v123456/products/abc.jpg
    const afterUpload = parts[1];
    const segments = afterUpload.split("/");
    const filtered = segments.filter(
      (seg) => !seg.includes("f_auto") && !/^v\d+$/.test(seg)
    );
    const fullPath = filtered.join("/");
    return fullPath.replace(/\.[^/.]+$/, "");
  } catch {
    return null;
  }
}

export function generateCloudinarySignature(
  paramsToSign: Record<string, string | number>
): string {
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  if (!apiSecret) {
    throw new Error("CLOUDINARY_API_SECRET is not configured");
  }

  const sorted = Object.keys(paramsToSign)
    .sort()
    .map((key) => `${key}=${paramsToSign[key]}`)
    .join("&");

  return crypto
    .createHash("sha1")
    .update(`${sorted}${apiSecret}`)
    .digest("hex");
}

export async function deleteFromCloudinary(
  imageUrl: string
): Promise<{ deleted: boolean; reason?: string }> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    return {
      deleted: false,
      reason: "Cloudinary API key/secret not set — skipped remote cleanup",
    };
  }

  const publicId = extractCloudinaryPublicId(imageUrl);
  if (!publicId) {
    return { deleted: false, reason: "Not a Cloudinary URL" };
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const signature = generateCloudinarySignature({
    public_id: publicId,
    timestamp,
  });

  const body = new URLSearchParams({
    public_id: publicId,
    timestamp: String(timestamp),
    api_key: apiKey,
    signature,
  });

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
    {
      method: "POST",
      body,
    }
  );

  if (!res.ok) {
    return { deleted: false, reason: `HTTP ${res.status}` };
  }

  const data = await res.json();
  return { deleted: data.result === "ok", reason: data.result };
}
