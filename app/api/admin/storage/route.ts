import { NextResponse } from "next/server";
import { adminDb, isAdminConfigured, requireAdmin } from "@/lib/firebase/admin";

function clean(v: string | undefined): string {
  return (v || "").trim().replace(/^["']|["']$/g, "");
}

export async function GET(request: Request) {
  const admin = await requireAdmin(request);
  if (!admin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 1. Firestore document stats
  const firestoreStats: {
    configured: boolean;
    totalDocuments: number;
    estimatedMB: number;
    freeLimitMB: number;
    collections: Record<string, number>;
  } = {
    configured: Boolean(isAdminConfigured && adminDb),
    totalDocuments: 0,
    estimatedMB: 0,
    freeLimitMB: 1024, // 1 GiB Spark Free Plan
    collections: {},
  };

  if (isAdminConfigured && adminDb) {
    const names = [
      "products",
      "categories",
      "orders",
      "users",
      "reviews",
      "messages",
      "customOrders",
      "newsletter",
      "activityLog",
      "settings",
    ];
    const snaps = await Promise.all(
      names.map((n) => adminDb!.collection(n).count().get().catch(() => null))
    );
    let totalDocs = 0;
    names.forEach((n, idx) => {
      const c = snaps[idx]?.data()?.count ?? 0;
      firestoreStats.collections[n] = c;
      totalDocs += c;
    });
    firestoreStats.totalDocuments = totalDocs;
    // Conservative average ~2.5 KB per document including indexes
    firestoreStats.estimatedMB = Number(((totalDocs * 2.5) / 1024).toFixed(3));
  }

  // 2. Cloudinary Free Tier Usage API
  const cloudName = clean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME);
  const apiKey = clean(process.env.CLOUDINARY_API_KEY);
  const apiSecret = clean(process.env.CLOUDINARY_API_SECRET);

  let cloudinaryStats: {
    configured: boolean;
    hasUsageKeys: boolean;
    cloudName: string;
    storageUsedMB: number;
    storageLimitMB: number;
    bandwidthUsedMB: number;
    bandwidthLimitMB: number;
    creditsUsed: number;
    creditsLimit: number;
    resources: number;
    error?: string;
  } = {
    configured: Boolean(cloudName),
    hasUsageKeys: Boolean(cloudName && apiKey && apiSecret),
    cloudName,
    storageUsedMB: 0,
    storageLimitMB: 25 * 1024,
    bandwidthUsedMB: 0,
    bandwidthLimitMB: 25 * 1024,
    creditsUsed: 0,
    creditsLimit: 25,
    resources: 0,
  };

  if (cloudName && apiKey && apiSecret) {
    try {
      const auth = Buffer.from(`${apiKey}:${apiSecret}`).toString("base64");
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/usage`,
        {
          headers: { Authorization: `Basic ${auth}` },
          cache: "no-store",
        }
      );
      if (res.ok) {
        const usage = await res.json();
        const storageBytes = Number(usage?.storage?.usage || 0);
        const bandwidthBytes = Number(usage?.bandwidth?.usage || 0);
        cloudinaryStats = {
          ...cloudinaryStats,
          storageUsedMB: Number((storageBytes / (1024 * 1024)).toFixed(2)),
          bandwidthUsedMB: Number((bandwidthBytes / (1024 * 1024)).toFixed(2)),
          creditsUsed: Number(usage?.credits?.usage || 0),
          creditsLimit: Number(usage?.credits?.limit || 25),
          resources: Number(usage?.resources || 0),
        };
      } else {
        cloudinaryStats.error = `Cloudinary Usage API returned HTTP ${res.status}`;
      }
    } catch (err) {
      cloudinaryStats.error =
        err instanceof Error ? err.message : "Could not reach Cloudinary API";
    }
  }

  return NextResponse.json({
    firestore: firestoreStats,
    cloudinary: cloudinaryStats,
    optimization: {
      cloudinaryAutoWebP: true,
      maxImageWidth: 1200,
      qualityMode: "q_auto,f_auto",
      nextImageFormats: ["AVIF", "WebP"],
    },
  });
}
