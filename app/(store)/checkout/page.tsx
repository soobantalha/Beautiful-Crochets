import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/catalog";
import { CheckoutClient } from "@/components/shop/CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Beautiful Crochets handmade order.",
};

export default async function CheckoutPage() {
  const settings = await getSiteSettings();
  return <CheckoutClient settings={settings} />;
}
