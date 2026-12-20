"use client";

import React, { useEffect, useState } from "react";
import { Save, RotateCcw, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import { DEFAULT_SITE_CONTENT, DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import type { SiteContent, SiteSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";

interface FieldDef {
  key: keyof SiteContent;
  label: string;
  multiline?: boolean;
}

const SECTIONS: { title: string; fields: FieldDef[] }[] = [
  {
    title: "Hero Banner",
    fields: [
      { key: "heroBadge", label: "Top Badge Text" },
      { key: "heroTitleStart", label: "Headline Start" },
      { key: "heroTitleAccent", label: "Italic Accent Word" },
      { key: "heroTitleEnd", label: "Headline End" },
      { key: "heroSubtitle", label: "Hero Subtitle", multiline: true },
      { key: "heroPrimaryCta", label: "Primary Button Text" },
      { key: "heroSecondaryCta", label: "Secondary Button Text" },
      { key: "heroHighlight1", label: "Bottom Highlight 1" },
      { key: "heroHighlight2", label: "Bottom Highlight 2" },
      { key: "heroHighlight3", label: "Bottom Highlight 3" },
    ],
  },
  {
    title: "Three Craft Pillars Strip",
    fields: [
      { key: "pillar1Title", label: "Pillar 1 Title" },
      { key: "pillar1Desc", label: "Pillar 1 Description", multiline: true },
      { key: "pillar2Title", label: "Pillar 2 Title" },
      { key: "pillar2Desc", label: "Pillar 2 Description", multiline: true },
      { key: "pillar3Title", label: "Pillar 3 Title" },
      { key: "pillar3Desc", label: "Pillar 3 Description", multiline: true },
    ],
  },
  {
    title: "Homepage Section Headings",
    fields: [
      { key: "woolLabel", label: "Wool Palette Label" },
      { key: "woolHeading", label: "Wool Palette Heading" },
      { key: "woolSubheading", label: "Wool Palette Subtitle", multiline: true },
      { key: "categoriesLabel", label: "Categories Label" },
      { key: "categoriesHeading", label: "Categories Heading" },
      { key: "featuredLabel", label: "Featured Gallery Label" },
      { key: "featuredHeading", label: "Featured Gallery Heading" },
      { key: "reviewsLabel", label: "Reviews Label" },
      { key: "reviewsHeading", label: "Reviews Heading" },
      { key: "galleryLabel", label: "Journal Label" },
      { key: "galleryHandle", label: "Instagram Handle Display" },
      { key: "newsletterLabel", label: "Newsletter Label" },
      { key: "newsletterHeading", label: "Newsletter Heading" },
      { key: "newsletterSubheading", label: "Newsletter Subtitle", multiline: true },
    ],
  },
  {
    title: "Custom Orders Banner",
    fields: [
      { key: "customBannerBadge", label: "Badge Text" },
      { key: "customBannerTitleStart", label: "Headline Start" },
      { key: "customBannerTitleAccent", label: "Italic Accent Phrase" },
      { key: "customBannerDesc", label: "Banner Description", multiline: true },
      { key: "customBannerCta", label: "Button Text" },
    ],
  },
  {
    title: "Our Story / About Page & Footer",
    fields: [
      { key: "aboutLabel", label: "About Page Label" },
      { key: "aboutTitleStart", label: "About Headline Start" },
      { key: "aboutTitleAccent", label: "About Italic Accent" },
      { key: "aboutParagraph1", label: "About Paragraph 1", multiline: true },
      { key: "aboutParagraph2", label: "About Paragraph 2", multiline: true },
      { key: "aboutAtelierHeading", label: "Atelier Section Heading" },
      { key: "aboutAtelierText", label: "Atelier Section Text", multiline: true },
      { key: "footerManifesto", label: "Footer Description", multiline: true },
    ],
  },
];

export default function AdminContentCmsPage() {
  const { getIdToken } = useAuth();
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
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
          if (data.settings) {
            setSettings(data.settings);
            setContent({
              ...DEFAULT_SITE_CONTENT,
              ...(data.settings.content || {}),
            });
          }
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [getIdToken]);

  const updateField = (key: keyof SiteContent, value: string) => {
    setContent((prev) => ({ ...prev, [key]: value }));
  };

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
        body: JSON.stringify({
          ...settings,
          content,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save display text");
      toast.success("All website text updated live!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-3xl skeleton-warm" />;
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)] inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Live Copy Manager
          </p>
          <h1 className="font-display text-3xl font-medium">
            Website Text & CMS
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Edit any heading, story, banner, or button text on your storefront.
            Changes go live immediately after saving.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Reset all fields to the refined default wording?")) {
                setContent(DEFAULT_SITE_CONTENT);
              }
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Defaults
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save All Text"}
          </Button>
        </div>
      </div>

      {/* Announcement bar shortcut */}
      <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-3 shadow-sm">
        <h2 className="font-display text-xl font-medium">Top Announcement Bar</h2>
        <Input
          value={settings.announcementText}
          onChange={(e) =>
            setSettings({ ...settings, announcementText: e.target.value })
          }
        />
      </div>

      {SECTIONS.map((section) => (
        <div
          key={section.title}
          className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4 shadow-sm"
        >
          <h2 className="font-display text-xl font-medium border-b border-[var(--border-warm)] pb-3">
            {section.title}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.fields.map((field) => (
              <div
                key={field.key}
                className={field.multiline ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}
              >
                <Label htmlFor={`cms-${field.key}`}>{field.label}</Label>
                {field.multiline ? (
                  <Textarea
                    id={`cms-${field.key}`}
                    rows={3}
                    value={content[field.key] || ""}
                    onChange={(e) => updateField(field.key, e.target.value)}
                  />
                ) : (
                  <Input
                    id={`cms-${field.key}`}
                    value={content[field.key] || ""}
                    onChange={(e) => updateField(field.key, e.target.value)}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="sticky bottom-4 flex justify-end">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={saving}
          className="shadow-xl"
        >
          <Save className="h-4 w-4" />
          {saving ? "Saving Live Text..." : "Save & Publish All Website Text"}
        </Button>
      </div>
    </form>
  );
}
