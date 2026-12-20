import type { SiteContent, SiteSettings } from "@/types";

export const BRAND = {
  name: "Beautiful Crochets",
  tagline: "Crafted Beyond the Ordinary",
  shortTagline: "Crafted Beyond the Ordinary",
  developer: "Sooban Talha Technologies",
  developerUrl: "https://soobantalhatech.xyz",
  signature: "Crafted by Sooban Talha Technologies",
  developedBy: "Developed by Sooban Talha Technologies",
  supportEmail: "crochetsbeautiful@gmail.com",
  instagramHandle: "@beautiful_crochets",
  instagramUrl: "https://instagram.com/beautiful_crochets",
  location: "Artisan Studio · India & Worldwide",
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  heroBadge: "Crafted Beyond the Ordinary",
  heroTitleStart: "Handmade Crochet,",
  heroTitleAccent: "Timelessly",
  heroTitleEnd: "Crafted.",
  heroSubtitle:
    "Discover one-of-a-kind crocheted creations thoughtfully shaped stitch by stitch. Book your favorite pieces directly and finalize details with us on Instagram.",
  heroPrimaryCta: "Explore the Gallery",
  heroSecondaryCta: "Request a Custom Piece",
  heroHighlight1: "100% Hand-Crocheted",
  heroHighlight2: "Personal Studio Review",
  heroHighlight3: "Instagram Concierge",
  pillar1Title: "Slow, Intentional Craft",
  pillar1Desc:
    "Every creation is worked carefully by hand without factory shortcuts, celebrating patience and texture.",
  pillar2Title: "Thoughtful Yarns",
  pillar2Desc:
    "Soft, enduring yarns selected for rich warmth, clean structure, and lasting beauty.",
  pillar3Title: "Made for Your Story",
  pillar3Desc:
    "Each piece is reviewed personally and coordinated directly with you via Instagram DM.",
  woolLabel: "Signature Palette",
  woolHeading: "Woven From Curated Tones",
  woolSubheading:
    "Warm, timeless yarn shades inspired by natural linen, caramel, rose, and studio earth.",
  categoriesLabel: "Curated Showcase",
  categoriesHeading: "Explore Collections",
  featuredLabel: "Featured Pieces",
  featuredHeading: "From Our Display Gallery",
  customBannerBadge: "Bespoke Requests",
  customBannerTitleStart: "Commission a",
  customBannerTitleAccent: "Custom Creation",
  customBannerDesc:
    "Share the colors, size, and inspiration you have in mind. We review every request personally and chat with you on Instagram to bring it to life.",
  customBannerCta: "Start Custom Request",
  reviewsLabel: "Collector Notes",
  reviewsHeading: "Words From Our Patrons",
  galleryLabel: "Studio Journal",
  galleryHandle: "@beautiful_crochets",
  newsletterLabel: "Private Updates",
  newsletterHeading: "Join Our Studio Letters",
  newsletterSubheading:
    "Receive quiet notes when new handmade creations are added to the gallery.",
  aboutLabel: "Our Story",
  aboutTitleStart: "Every Stitch Holds a",
  aboutTitleAccent: "Quiet Story",
  aboutParagraph1:
    "At Beautiful Crochets, every creation is made slowly by hand—shaped with patience, texture, and genuine love for timeless crochet artistry.",
  aboutParagraph2:
    "Our gallery is built as a curated display of our finest handmade work. Book any piece or custom idea, and we will connect directly on Instagram to personalize every detail.",
  aboutAtelierHeading: "Crafted Beyond the Ordinary.",
  aboutAtelierText:
    "No two handmade pieces are identical. That subtle signature of hand-tension and care makes every creation unmistakably yours.",
  footerManifesto:
    "Handmade crochet creations crafted slowly stitch by stitch. Browse our display gallery and connect with us on Instagram for bookings and custom orders.",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  announcementText:
    "Handmade crochet showcase · Orders reviewed & confirmed personally on Instagram ✨",
  shippingFee: 0,
  freeShippingThreshold: 0,
  paymentMethodEnabled: "review_instagram",
  stripeEnabled: false,
  razorpayEnabled: false,
  contactEmail: "crochetsbeautiful@gmail.com",
  googleSheetUrl: "",
  socialLinks: {
    instagram: "https://instagram.com/beautiful_crochets",
    facebook: "",
  },
  content: DEFAULT_SITE_CONTENT,
};

export const STATIC_GALLERY_IMAGES: { label: string; url: string }[] = [
  { label: "Brand Seal Logo", url: "/logo.jpg" },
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
      "Booked for review. Once reviewed, our studio will connect with you via Instagram DM or email to confirm details.",
  },
  accepted: {
    label: "Accepted",
    badgeClass:
      "bg-emerald-100 text-emerald-900 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
    description:
      "Your booking has been accepted! We will coordinate pricing, customization, and dispatch on Instagram.",
  },
  processing: {
    label: "Crafting / Processing",
    badgeClass:
      "bg-sky-100 text-sky-900 border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800",
    description:
      "Our studio is crafting, finishing, and packaging your handmade piece.",
  },
  shipped: {
    label: "Shipped",
    badgeClass:
      "bg-indigo-100 text-indigo-900 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800",
    description: "Your parcel has been dispatched and is on its way.",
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
      "We were unable to fulfill this booking right now. Please DM us on Instagram for alternatives.",
  },
  cancelled: {
    label: "Cancelled",
    badgeClass:
      "bg-rose-100 text-rose-900 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
    description: "This booking was cancelled.",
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
