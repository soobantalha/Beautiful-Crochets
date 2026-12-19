import React from "react";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { FirstVisitModal } from "@/components/layout/FirstVisitModal";
import { getSiteSettings } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSiteSettings();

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
