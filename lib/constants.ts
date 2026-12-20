import type { SiteSettings } from "@/types";

export const BRAND = {
  name: "Beautiful Crochets",
  tagline: "Crafted Beyond the Ordinary · Handmade with love, crafted to last.",
  shortTagline: "Crafted Beyond the Ordinary",
  developer: "Sooban Talha Technologies",
  developerUrl: "https://soobantalhatech.xyz",
  signature: "Crafted by Sooban Talha Technologies",
  developedBy: "Developed by Sooban Talha Technologies",
  supportEmail: "crochetsbeautiful@gmail.com",
  location: "Artisan Studio · Worldwide Shipping",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText:
    "Orders reviewed personally by our atelier · Complimentary gift wrapping on orders over ₹2,999 ✨",
  shippingFee: 14900, // ₹149
  freeShippingThreshold: 299900, // ₹2,999
  paymentMethodEnabled: "review_whatsapp",
  stripeEnabled: false,
  razorpayEnabled: false,
  contactEmail: "crochetsbeautiful@gmail.com",
  whatsappNumber: "919999999999",
  googleSheetUrl: "",
  socialLinks: {
    instagram: "https://instagram.com/beautifulcrochets",
    whatsapp: "https://wa.me/919999999999",
    facebook: "https://facebook.com/beautifulcrochets",
  },
};

export const STATIC_GALLERY_IMAGES: { label: string; url: string }[] = [
  { label: "Heirloom Sunburst Tote", url: "/products/sample-tote/main.svg" },
  { label: "Tote Detail Stitch", url: "/products/sample-tote/detail.svg" },
  { label: "Meadow Knit Cardigan", url: "/products/sample-cardigan/main.svg" },
  { label: "Cardigan Sleeve Detail", url: "/products/sample-cardigan/detail.svg" },
  { label: "Waffle Throw Blanket", url: "/products/sample-blanket/main.svg" },
  { label: "Blanket Texture", url: "/products/sample-blanket/detail.svg" },
  { label: "Velvet Rose Bouquet", url: "/products/sample-bouquet/main.svg" },
  { label: "Botanical Plush Bunny", url: "/products/sample-amigurumi/main.svg" },
  { label: "Cottage Bucket Hat", url: "/products/sample-hat/main.svg" },
  { label: "Lace Market Coasters", url: "/products/sample-coasters/main.svg" },
  { label: "Studio Editorial 1", url: "/gallery/gallery-1.svg" },
  { label: "Studio Editorial 2", url: "/gallery/gallery-2.svg" },
  { label: "Studio Editorial 3", url: "/gallery/gallery-3.svg" },
  { label: "Studio Editorial 4", url: "/gallery/gallery-4.svg" },
];

export const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string; description: string }
> = {
  in_review: {
    label: "In Review",
    badgeClass:
      "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800",
    description:
      "Booked for studio review. Our team will verify availability and contact you on WhatsApp or email shortly.",
  },
  accepted: {
    label: "Accepted",
    badgeClass:
      "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
    description:
      "Your order has been accepted by our atelier and queued for preparation.",
  },
  processing: {
    label: "Crafting / Processing",
    badgeClass:
      "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800",
    description:
      "Our artisans are preparing, inspecting, and gift-wrapping your pieces.",
  },
  shipped: {
    label: "Shipped",
    badgeClass:
      "bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800",
    description: "Your parcel has left the studio and is on its way to you.",
  },
  delivered: {
    label: "Delivered",
    badgeClass:
      "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
    description: "Delivered with care. Thank you for supporting handmade craft.",
  },
  declined: {
    label: "Declined",
    badgeClass:
      "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
    description:
      "We were unable to fulfill this request at the moment. Please reach out on WhatsApp for alternatives.",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass:
      "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
    description: "This order was cancelled.",
  },
};

export const CUSTOM_ORDER_TYPES = [
  "Heirloom Blanket / Throw",
  "Cardigan / Sweater",
  "Tote Bag / Handbag",
  "Amigurumi / Keepsake Plush",
  "Crochet Floral Bouquet",
  "Home Decor & Tableware",
  "Baby Heirloom Set",
  "Bespoke Apparel",
];

export const CUSTOM_ORDER_COLORS = [
  { name: "Warm Cream", hex: "#FAF6F0" },
  { name: "Caramel", hex: "#C08457" },
  { name: "Walnut", hex: "#6B4E3D" },
  { name: "Blush Peach", hex: "#E8C4A0" },
  { name: "Sage Moss", hex: "#6B8269" },
  { name: "Terracotta", hex: "#B55D43" },
  { name: "Dusty Rose", hex: "#C68B8E" },
  { name: "Espresso", hex: "#2A211B" },
  { name: "Oatmeal", hex: "#DFD3C3" },
  { name: "Midnight", hex: "#222A35" },
];
