"use client";

import React, { useEffect, useState } from "react";
import { ExternalLink, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import type { PaymentMethod, SiteSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Switch } from "@/components/ui/primitives";

export default function AdminSettingsPage() {
  const { getIdToken } = useAuth();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const token = await getIdToken();
        const res = await fetch("/api/admin/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data.settings) setSettings(data.settings);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [getIdToken]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settings),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save settings");
      toast.success("Site settings saved!");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save settings"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-3xl skeleton-warm" />;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)]">
          Full Studio Controls
        </p>
        <h1 className="font-display text-3xl font-medium">Site Settings</h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 sm:p-8 space-y-6 shadow-sm"
      >
        <div className="space-y-1.5">
          <Label htmlFor="s-ann">Announcement Bar Text</Label>
          <Input
            id="s-ann"
            value={settings.announcementText}
            onChange={(e) =>
              setSettings({ ...settings, announcementText: e.target.value })
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-ship">Standard Shipping Fee (₹ INR)</Label>
            <Input
              id="s-ship"
              type="number"
              step="0.01"
              value={settings.shippingFee / 100}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  shippingFee: Math.round(Number(e.target.value) * 100),
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-free">Free Shipping Threshold (₹ INR)</Label>
            <Input
              id="s-free"
              type="number"
              step="0.01"
              value={settings.freeShippingThreshold / 100}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  freeShippingThreshold: Math.round(
                    Number(e.target.value) * 100
                  ),
                })
              }
            />
          </div>
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4">
          <Label htmlFor="s-pay">Order Settlement Mode (Admin Controlled)</Label>
          <select
            id="s-pay"
            value={settings.paymentMethodEnabled}
            onChange={(e) =>
              setSettings({
                ...settings,
                paymentMethodEnabled: e.target.value as PaymentMethod,
              })
            }
            className="flex h-11 w-full rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 text-sm"
          >
            <option value="review_whatsapp">
              Book for Review → Admin Coordinates via WhatsApp (Default)
            </option>
            <option value="cod">Cash on Delivery (Handled After Review)</option>
            <option value="stripe">Stripe (Requires API keys)</option>
            <option value="razorpay">Razorpay (Requires API keys)</option>
          </select>

          <div className="flex flex-wrap gap-6 pt-2">
            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <Switch
                checked={Boolean(settings.stripeEnabled)}
                onCheckedChange={(v) =>
                  setSettings({ ...settings, stripeEnabled: v })
                }
              />
              Enable Stripe Option
            </label>
            <label className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <Switch
                checked={Boolean(settings.razorpayEnabled)}
                onCheckedChange={(v) =>
                  setSettings({ ...settings, razorpayEnabled: v })
                }
              />
              Enable Razorpay Option
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="s-email">Contact Email</Label>
            <Input
              id="s-email"
              type="email"
              value={settings.contactEmail}
              onChange={(e) =>
                setSettings({ ...settings, contactEmail: e.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-wa-num">Studio WhatsApp Number (Digits)</Label>
            <Input
              id="s-wa-num"
              placeholder="e.g. 923001234567"
              value={settings.whatsappNumber || ""}
              onChange={(e) =>
                setSettings({ ...settings, whatsappNumber: e.target.value })
              }
            />
          </div>
        </div>

        {/* Google Sheet quick-open URL */}
        <div className="space-y-2 rounded-2xl border border-[var(--border-warm)] bg-[var(--bg)]/50 p-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="s-sheet" className="flex items-center gap-1.5">
              <FileSpreadsheet className="h-3.5 w-3.5 text-[var(--primary)]" />
              Google Sheet Direct View URL (Admin Quick Shortcut)
            </Label>
            {settings.googleSheetUrl && (
              <a
                href={settings.googleSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                Open Sheet
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <Input
            id="s-sheet"
            placeholder="https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit"
            value={settings.googleSheetUrl || ""}
            onChange={(e) =>
              setSettings({ ...settings, googleSheetUrl: e.target.value })
            }
          />
          <p className="text-[11px] text-[var(--muted)]">
            Live data syncing uses the single{" "}
            <code className="font-mono">GOOGLE_SHEET_WEBHOOK_URL</code>{" "}
            environment variable in Vercel / <code className="font-mono">.env.local</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="s-ig">Instagram URL</Label>
            <Input
              id="s-ig"
              value={settings.socialLinks.instagram}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    instagram: e.target.value,
                  },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-wa">WhatsApp Link</Label>
            <Input
              id="s-wa"
              value={settings.socialLinks.whatsapp}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    whatsapp: e.target.value,
                  },
                })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="s-fb">Facebook URL</Label>
            <Input
              id="s-fb"
              value={settings.socialLinks.facebook}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  socialLinks: {
                    ...settings.socialLinks,
                    facebook: e.target.value,
                  },
                })
              }
            />
          </div>
        </div>

        <Button type="submit" variant="primary" size="lg" disabled={saving}>
          {saving ? "Saving..." : "Save Site Settings"}
        </Button>
      </form>
    </div>
  );
}
