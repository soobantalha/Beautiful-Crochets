import type { Metadata } from "next";
import { Fraunces, DM_Sans, Cormorant_Garamond } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { BRAND } from "@/lib/constants";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["italic", "normal"],
  variable: "--font-cormorant",
  display: "swap",
});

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${fraunces.variable} ${dmSans.variable} ${cormorant.variable}`}
    >
      <body className="min-h-screen bg-[var(--bg)] text-[var(--text)] font-sans antialiased selection:bg-[#C08457]/25">
        <div className="grain-overlay" aria-hidden="true" />
        <ThemeProvider>
          <AuthProvider>
            <SmoothScrollProvider>
              {children}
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
