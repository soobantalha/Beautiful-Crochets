"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import {
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/AuthProvider";
import {
  BRAND,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/constants";
import type { SiteContent, SiteSettings } from "@/types";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FieldDef {
  key: keyof SiteContent;
  label: string;
  multiline?: boolean;
}

const SECTIONS: { id: string; title: string; fields: FieldDef[] }[] = [
  {
    id: "hero",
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
    id: "pillars",
    title: "Craft Pillars",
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
    id: "sections",
    title: "Section Headings",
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
    id: "custom",
    title: "Custom Banner",
    fields: [
      { key: "customBannerBadge", label: "Badge Text" },
      { key: "customBannerTitleStart", label: "Headline Start" },
      { key: "customBannerTitleAccent", label: "Italic Accent Phrase" },
      { key: "customBannerDesc", label: "Banner Description", multiline: true },
      { key: "customBannerCta", label: "Button Text" },
    ],
  },
  {
    id: "about",
    title: "Our Story & Footer",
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
  const [activeTab, setActiveTab] = useState("hero");
  const [previewMode, setPreviewMode] = useState<"desktop" | "mobile">("desktop");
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
      toast.success("All website text published live!");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-96 rounded-3xl skeleton-warm" />;
  }

  const currentSection =
    SECTIONS.find((s) => s.id === activeTab) || SECTIONS[0];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--primary)] inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Live Visual CMS
          </p>
          <h1 className="font-display text-3xl font-medium">
            Edit Website Text With Live Preview
          </h1>
          <p className="text-xs text-[var(--muted)] mt-1">
            Type on the left and watch the real storefront preview update
            instantly on the right.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              if (confirm("Reset all text to refined defaults?")) {
                setContent(DEFAULT_SITE_CONTENT);
              }
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Publishing..." : "Publish Changes"}
          </Button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-2">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveTab(s.id)}
            className={cn(
              "rounded-full px-4 py-1.5 text-xs font-medium border transition-colors cursor-pointer",
              activeTab === s.id
                ? "bg-[#2A211B] text-[#FAF6F0] border-[#2A211B] dark:bg-[#D9A67A] dark:text-[#14100D]"
                : "border-[var(--border-warm)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--primary)]"
            )}
          >
            {s.title}
          </button>
        ))}
      </div>

      {/* Split Screen Editor + Live Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Left: Text Controls */}
        <div className="xl:col-span-5 space-y-4">
          {activeTab === "hero" && (
            <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 space-y-2 shadow-sm">
              <Label htmlFor="cms-announcement">Top Announcement Bar</Label>
              <Input
                id="cms-announcement"
                value={settings.announcementText}
                onChange={(e) =>
                  setSettings({ ...settings, announcementText: e.target.value })
                }
              />
            </div>
          )}

          <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-5 sm:p-6 space-y-4 shadow-sm">
            <h2 className="font-display text-xl font-medium border-b border-[var(--border-warm)] pb-2.5">
              {currentSection.title}
            </h2>
            <div className="space-y-3.5">
              {currentSection.fields.map((field) => (
                <div key={field.key} className="space-y-1.5">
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
        </div>

        {/* Right: Sticky Live Preview */}
        <div className="xl:col-span-7 xl:sticky xl:top-20 space-y-3">
          <div className="flex items-center justify-between rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] px-4 py-2.5">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--primary)]">
              Live Preview
            </span>
            <div className="flex items-center gap-1 rounded-full border border-[var(--border-warm)] bg-[var(--bg)] p-0.5">
              <button
                type="button"
                onClick={() => setPreviewMode("desktop")}
                className={cn(
                  "rounded-full p-1.5 cursor-pointer",
                  previewMode === "desktop"
                    ? "bg-[#2A211B] text-white"
                    : "text-[var(--muted)]"
                )}
                aria-label="Desktop preview"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("mobile")}
                className={cn(
                  "rounded-full p-1.5 cursor-pointer",
                  previewMode === "mobile"
                    ? "bg-[#2A211B] text-white"
                    : "text-[var(--muted)]"
                )}
                aria-label="Mobile preview"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div
            className={cn(
              "mx-auto overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[#FAF6F0] text-[#2A211B] shadow-luxury transition-all duration-300",
              previewMode === "mobile" ? "max-w-[360px]" : "w-full"
            )}
          >
            {/* Preview Announcement Bar */}
            <div className="bg-[#2A211B] px-3 py-1.5 text-center text-[10px] text-[#FAF6F0]">
              {settings.announcementText}
            </div>

            {/* Preview Hero */}
            <div className="relative overflow-hidden bg-[#211813] p-6 text-[#FAF6F0]">
              <Image
                src="/logo.jpg"
                alt=""
                aria-hidden="true"
                fill
                className="object-cover opacity-22 blur-xl"
              />
              <div className="relative z-10 space-y-3 text-center">
                <span className="inline-block rounded-full border border-[#E8C4A0]/40 bg-[#FAF6F0]/10 px-3 py-0.5 text-[10px] uppercase tracking-widest text-[#F3D8BA]">
                  {content.heroBadge}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-medium leading-tight">
                  {content.heroTitleStart}{" "}
                  <span className="font-accent italic text-[#F0D1AE]">
                    {content.heroTitleAccent}
                  </span>{" "}
                  {content.heroTitleEnd}
                </h3>
                <p className="mx-auto max-w-md text-xs text-[#FAF6F0]/80 leading-relaxed">
                  {content.heroSubtitle}
                </p>
                <div className="flex flex-wrap justify-center gap-2 pt-1">
                  <span className="rounded-full bg-[#C08457] px-4 py-1.5 text-[11px] font-semibold text-[#14100D]">
                    {content.heroPrimaryCta}
                  </span>
                  <span className="rounded-full border border-[#E8C4A0]/45 px-4 py-1.5 text-[11px]">
                    {content.heroSecondaryCta}
                  </span>
                </div>
                <p className="pt-2 text-[9px] uppercase tracking-widest text-[#E8C4A0]/80">
                  {content.heroHighlight1} · {content.heroHighlight2} ·{" "}
                  {content.heroHighlight3}
                </p>
              </div>
            </div>

            {/* Preview Active Section Detail */}
            {activeTab === "pillars" && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-5">
                {[
                  [content.pillar1Title, content.pillar1Desc],
                  [content.pillar2Title, content.pillar2Desc],
                  [content.pillar3Title, content.pillar3Desc],
                ].map(([t, d], i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#6B4E3D]/15 p-3"
                  >
                    <p className="font-display text-sm font-medium">{t}</p>
                    <p className="mt-1 text-[11px] text-[#7A6A5C]">{d}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "sections" && (
              <div className="space-y-4 bg-white p-5 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.woolLabel}
                  </p>
                  <p className="font-display text-xl font-medium">
                    {content.woolHeading}
                  </p>
                  <p className="text-xs text-[#7A6A5C]">
                    {content.woolSubheading}
                  </p>
                </div>
                <div className="border-t border-[#6B4E3D]/10 pt-3">
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.categoriesLabel}
                  </p>
                  <p className="font-display text-lg">
                    {content.categoriesHeading}
                  </p>
                </div>
                <div className="border-t border-[#6B4E3D]/10 pt-3">
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.featuredLabel}
                  </p>
                  <p className="font-display text-lg">
                    {content.featuredHeading}
                  </p>
                </div>
                <div className="border-t border-[#6B4E3D]/10 pt-3">
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.reviewsLabel}
                  </p>
                  <p className="font-display text-lg">
                    {content.reviewsHeading}
                  </p>
                </div>
                <div className="border-t border-[#6B4E3D]/10 pt-3">
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.galleryLabel}
                  </p>
                  <p className="font-display text-lg">
                    {content.galleryHandle}
                  </p>
                </div>
                <div className="border-t border-[#6B4E3D]/10 pt-3">
                  <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                    {content.newsletterLabel}
                  </p>
                  <p className="font-display text-lg">
                    {content.newsletterHeading}
                  </p>
                  <p className="text-xs text-[#7A6A5C]">
                    {content.newsletterSubheading}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "custom" && (
              <div className="bg-[#2A211B] p-6 text-[#FAF6F0] space-y-2 m-4 rounded-2xl">
                <span className="text-[10px] uppercase tracking-widest text-[#E8C4A0]">
                  {content.customBannerBadge}
                </span>
                <p className="font-display text-2xl">
                  {content.customBannerTitleStart}{" "}
                  <span className="font-accent italic text-[#E8C4A0]">
                    {content.customBannerTitleAccent}
                  </span>
                </p>
                <p className="text-xs text-[#FAF6F0]/80">
                  {content.customBannerDesc}
                </p>
                <span className="inline-block mt-2 rounded-full bg-[#E8C4A0] px-4 py-1.5 text-[11px] font-semibold text-[#14100D]">
                  {content.customBannerCta}
                </span>
              </div>
            )}

            {activeTab === "about" && (
              <div className="bg-white p-6 space-y-3">
                <p className="text-[10px] uppercase tracking-widest text-[#C08457]">
                  {content.aboutLabel}
                </p>
                <h4 className="font-display text-2xl">
                  {content.aboutTitleStart}{" "}
                  <span className="font-accent italic text-[#C08457]">
                    {content.aboutTitleAccent}
                  </span>
                </h4>
                <p className="text-xs text-[#7A6A5C]">
                  {content.aboutParagraph1}
                </p>
                <p className="text-xs text-[#7A6A5C]">
                  {content.aboutParagraph2}
                </p>
                <div className="rounded-xl bg-[#FAF6F0] p-3 border border-[#6B4E3D]/10">
                  <p className="font-display text-sm">
                    {content.aboutAtelierHeading}
                  </p>
                  <p className="text-[11px] text-[#7A6A5C]">
                    {content.aboutAtelierText}
                  </p>
                </div>
              </div>
            )}

            {/* Preview Footer */}
            <div className="bg-[#2A211B] px-5 py-4 text-[10px] text-[#FAF6F0]/75 flex flex-col gap-2">
              <p className="line-clamp-2">{content.footerManifesto}</p>
              <div className="flex items-center justify-between border-t border-white/10 pt-2">
                <span>© {new Date().getFullYear()} {BRAND.name}</span>
                <span className="text-[#E8C4A0]">{BRAND.developedBy}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
