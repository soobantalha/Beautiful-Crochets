export type UserRole = "customer" | "admin" | "super_admin";

export interface ShippingAddress {
  id?: string;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  country: string;
  postalCode: string;
  isDefault?: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  role: UserRole;
  phone?: string;
  addresses: ShippingAddress[];
  trustedDevices?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  description: string;
  longDescription: string;
  price?: number | null; // optional, in paise (INR)
  compareAtPrice?: number | null; // optional, in paise (INR)
  stock: number;
  sku: string;
  category: string; // category slug
  tags: string[];
  materials: string;
  care: string;
  images: string[];
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  createdAt?: string;
  updatedAt?: string;
}

export type OrderStatus =
  | "in_review"
  | "accepted"
  | "processing"
  | "shipped"
  | "delivered"
  | "declined"
  | "cancelled";

export type PaymentMethod = "review_instagram" | "cod" | "stripe" | "razorpay";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  productId: string;
  slug?: string;
  title: string;
  price?: number | null; // optional, paise
  qty: number;
  image: string;
}

export interface OrderMeasurements {
  wristOrHand?: string;
  bustOrChest?: string;
  waistOrHip?: string;
  lengthOrHeight?: string;
  sleeveOrShoulder?: string;
  otherMeasurements?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail?: string;
  instagramHandle?: string;
  measurements?: OrderMeasurements;
  items: OrderItem[];
  subtotal: number; // paise
  shipping: number; // paise
  total: number; // paise
  hasUnpricedItems?: boolean;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  shippingAddress: ShippingAddress;
  trackingNumber?: string;
  declineReason?: string;
  notes?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  isRead: boolean;
  replyBody?: string;
  repliedAt?: string;
  createdAt: string;
}

export type CustomOrderStatus = "new" | "in_progress" | "done";

export interface CustomOrder {
  id: string;
  userId?: string | null;
  name: string;
  email: string;
  phone?: string;
  instagramHandle?: string;
  productType: string;
  colors: string[];
  size: string;
  deadline: string;
  budget: string;
  notes: string;
  status: CustomOrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface Review {
  id: string;
  productId: string; // product id or "general"
  productTitle?: string;
  userId: string;
  userName: string;
  rating: number;
  title: string;
  body: string;
  isApproved: boolean;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface SiteContent {
  heroBadge: string;
  heroTitleStart: string;
  heroTitleAccent: string;
  heroTitleEnd: string;
  heroSubtitle: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroHighlight1: string;
  heroHighlight2: string;
  heroHighlight3: string;
  pillar1Title: string;
  pillar1Desc: string;
  pillar2Title: string;
  pillar2Desc: string;
  pillar3Title: string;
  pillar3Desc: string;
  woolLabel: string;
  woolHeading: string;
  woolSubheading: string;
  categoriesLabel: string;
  categoriesHeading: string;
  featuredLabel: string;
  featuredHeading: string;
  customBannerBadge: string;
  customBannerTitleStart: string;
  customBannerTitleAccent: string;
  customBannerDesc: string;
  customBannerCta: string;
  reviewsLabel: string;
  reviewsHeading: string;
  galleryLabel: string;
  galleryHandle: string;
  newsletterLabel: string;
  newsletterHeading: string;
  newsletterSubheading: string;
  aboutLabel: string;
  aboutTitleStart: string;
  aboutTitleAccent: string;
  aboutParagraph1: string;
  aboutParagraph2: string;
  aboutAtelierHeading: string;
  aboutAtelierText: string;
  footerManifesto: string;
}

export interface SiteSettings {
  announcementText: string;
  shippingFee: number; // paise
  freeShippingThreshold: number; // paise
  paymentMethodEnabled: PaymentMethod;
  stripeEnabled?: boolean;
  razorpayEnabled?: boolean;
  contactEmail: string;
  googleSheetUrl?: string;
  socialLinks: {
    instagram: string;
    facebook: string;
  };
  content?: SiteContent;
  updatedAt?: string;
}

export interface VisitorLog {
  id: string; // visitorId or uid
  visitorId: string;
  name: string;
  email?: string;
  phone?: string;
  role: string;
  lastAction: string;
  recentPages: string[];
  visitCount: number;
  device?: string;
  lastSeenAt: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  target: string;
  details: string;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  title: string;
  price?: number | null; // optional, paise
  qty: number;
  image: string;
  stock: number;
  category?: string;
}
