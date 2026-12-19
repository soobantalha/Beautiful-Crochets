"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { DEFAULT_SITE_SETTINGS } from "@/lib/constants";
import type { SiteSettings } from "@/types";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { FirstVisitModal } from "@/components/layout/FirstVisitModal";

export function StoreChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith("/admin");
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;
    fetch("/api/settings/public")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data?.settings) {
          setSettings(data.settings);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AnnouncementBar text={settings.announcementText} />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} />
      <CartDrawer freeShippingThreshold={settings.freeShippingThreshold} />
      <FirstVisitModal />
    </div>
  );
}
