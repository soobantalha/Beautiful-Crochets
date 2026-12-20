"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Cloud, Database, RefreshCw, Sparkles, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";

interface StorageData {
  firestore: {
    configured: boolean;
    totalDocuments: number;
    estimatedMB: number;
    freeLimitMB: number;
    collections: Record<string, number>;
  };
  cloudinary: {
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
  };
  optimization: {
    cloudinaryAutoWebP: boolean;
    maxImageWidth: number;
    qualityMode: string;
    nextImageFormats: string[];
  };
}

function MeterBar({ used, limit }: { used: number; limit: number }) {
  const pct = Math.min(100, Math.max(1, (used / Math.max(1, limit)) * 100));
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--accent)]/25">
      <div
        className={`h-full rounded-full transition-all duration-500 ${
          pct > 80 ? "bg-rose-500" : pct > 50 ? "bg-amber-500" : "bg-[#C08457]"
        }`}
        style={{ width: `${used === 0 ? 0 : pct}%` }}
      />
    </div>
  );
}

export default function AdminStoragePage() {
  const { getIdToken } = useAuth();
  const [data, setData] = useState<StorageData | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/storage", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [getIdToken]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
            Free-Tier Infrastructure Health
          </p>
          <h1 className="font-display text-3xl font-medium">
            Storage & Image Optimization
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={load} disabled={loading}>
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh Usage
        </Button>
      </div>

      {loading && !data ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="h-64 rounded-3xl skeleton-warm" />
          <div className="h-64 rounded-3xl skeleton-warm" />
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Cloudinary Free Tier */}
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
                    <Cloud className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-medium">
                      Cloudinary Media
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      {data.cloudinary.cloudName || "Not configured"}
                    </p>
                  </div>
                </div>
                <Badge variant={data.cloudinary.configured ? "success" : "error"}>
                  {data.cloudinary.configured ? "Connected" : "Missing"}
                </Badge>
              </div>

              {data.cloudinary.error ? (
                <p className="rounded-2xl border border-amber-300 bg-amber-50/70 p-3 text-xs text-amber-900">
                  {data.cloudinary.error}
                </p>
              ) : !data.cloudinary.hasUsageKeys ? (
                <p className="text-xs text-[var(--muted)]">
                  Add <code>CLOUDINARY_API_KEY</code> and{" "}
                  <code>CLOUDINARY_API_SECRET</code> in Vercel to display live
                  MB/GB usage numbers.
                </p>
              ) : (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span>Storage Used</span>
                      <span>
                        {data.cloudinary.storageUsedMB} MB / 25,600 MB
                      </span>
                    </div>
                    <MeterBar
                      used={data.cloudinary.storageUsedMB}
                      limit={data.cloudinary.storageLimitMB}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span>Monthly Bandwidth</span>
                      <span>
                        {data.cloudinary.bandwidthUsedMB} MB / 25,600 MB
                      </span>
                    </div>
                    <MeterBar
                      used={data.cloudinary.bandwidthUsedMB}
                      limit={data.cloudinary.bandwidthLimitMB}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                    <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-3">
                      <p className="text-[var(--muted)]">Total Media Files</p>
                      <p className="mt-1 font-display text-xl font-semibold">
                        {data.cloudinary.resources}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-3">
                      <p className="text-[var(--muted)]">Credits Used</p>
                      <p className="mt-1 font-display text-xl font-semibold">
                        {data.cloudinary.creditsUsed.toFixed(2)} /{" "}
                        {data.cloudinary.creditsLimit}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Firestore Spark Free Tier */}
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--accent)]/30 text-[var(--primary)]">
                    <Database className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-xl font-medium">
                      Firestore Database
                    </h2>
                    <p className="text-xs text-[var(--muted)]">
                      Spark Free Plan (1 GiB limit)
                    </p>
                  </div>
                </div>
                <Badge variant={data.firestore.configured ? "success" : "error"}>
                  {data.firestore.configured ? "Connected" : "Missing"}
                </Badge>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span>Estimated Storage</span>
                  <span>
                    {data.firestore.estimatedMB} MB / {data.firestore.freeLimitMB}{" "}
                    MB
                  </span>
                </div>
                <MeterBar
                  used={data.firestore.estimatedMB}
                  limit={data.firestore.freeLimitMB}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
                {Object.entries(data.firestore.collections).map(
                  ([name, count]) => (
                    <div
                      key={name}
                      className="rounded-xl border border-[var(--border-warm)] bg-[var(--bg)]/60 p-2.5 flex items-center justify-between"
                    >
                      <span className="text-[var(--muted)] capitalize">
                        {name}
                      </span>
                      <span className="font-semibold">{count}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Active Optimization Status */}
          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm space-y-4">
            <h2 className="font-display text-xl font-medium flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[var(--primary)]" />
              Active Media Optimizations
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Cloudinary Auto-Compression</p>
                  <p className="text-[var(--muted)] mt-0.5">
                    Every upload appends <code>w_1200,q_auto,f_auto</code> to
                    deliver lightweight WebP/AVIF automatically.
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Next.js Image Pipeline</p>
                  <p className="text-[var(--muted)] mt-0.5">
                    Serves AVIF & WebP responsive srcsets matched to mobile &
                    desktop viewports.
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4 flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Remote Cleanup Enabled</p>
                  <p className="text-[var(--muted)] mt-0.5">
                    Removing an uploaded image from a product calls Cloudinary
                    destroy API to free space.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
