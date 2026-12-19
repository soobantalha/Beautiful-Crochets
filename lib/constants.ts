import type { SiteSettings } from "@/types";

export const BRAND = {
  name: "Beautiful Crochets",
  tagline: "Handmade with love, crafted to last.",
  developer: "Sooban Talha Technologies",
  signature: "Crafted by Sooban Talha Technologies",
  developedBy: "Developed by Sooban Talha Technologies",
  supportEmail: "hello@beautifulcrochets.com",
  location: "Artisan Studio · Worldwide Shipping",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText:
    "Complimentary gift wrapping & free shipping on orders over $120 ✨",
  shippingFee: 1200, // $12.00
  freeShippingThreshold: 12000, // $120.00
  paymentMethodEnabled: "cod",
  stripeEnabled: false,
  razorpayEnabled: false,
  contactEmail: "hello@beautifulcrochets.com",
  socialLinks: {
    instagram: "https://instagram.com/beautifulcrochets",
    whatsapp: "https://wa.me/15550192834",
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
  { label: string; badgeClass: string }
> = {
  pending: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800",
  },
  paid: {
    label: "Paid",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800",
  },
  processing: {
    label: "Crafting",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/50 dark:text-sky-200 dark:border-sky-800",
  },
  shipped: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-800",
  },
  delivered: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/50 dark:text-rose-200 dark:border-rose-800",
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
