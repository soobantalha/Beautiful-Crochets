import type { Metadata } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { StoreChrome } from "@/components/layout/StoreChrome";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://beautifulcrochets.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${BRAND.name} — Luxury Handmade Crochet Atelier`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "Crafted Beyond the Ordinary. Luxury small-batch crochet bags, heirloom blankets, cardigans, and everlasting floral bouquets by Beautiful Crochets.",
  verification: {
    google: "4BDDXS2yt8nxlysyoEk3UzFg4qKsxu1z49c7sbjl4Po",
  },
  icons: {
    icon: "/logo.jpg",
    apple: "/logo.jpg",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.shortTagline}`,
    description:
      "Small-batch heirloom crochet pieces crafted stitch by stitch from organic yarns.",
    images: ["/logo.jpg"],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.name,
    description: BRAND.shortTagline,
    images: ["/logo.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="4BDDXS2yt8nxlysyoEk3UzFg4qKsxu1z49c7sbjl4Po"
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans antialiased selection:bg-[#C08457]/25">
        <div className="grain-overlay" aria-hidden="true" />
        <ThemeProvider>
          <AuthProvider>
            <SmoothScrollProvider>
              <StoreChrome>{children}</StoreChrome>
              <Toaster
                position="bottom-right"
                toastOptions={{
                  style: {
                    background: "var(--surface)",
                    color: "var(--text)",
                    border: "1px solid var(--border-warm)",
                    borderRadius: "1rem",
                  },
                }}
              />
            </SmoothScrollProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
