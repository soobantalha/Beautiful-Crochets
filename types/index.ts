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
  price: number; // in cents
  compareAtPrice?: number | null; // in cents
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

export type PaymentMethod = "review_whatsapp" | "cod" | "stripe" | "razorpay";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface OrderItem {
  productId: string;
  slug?: string;
  title: string;
  price: number; // cents
  qty: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userEmail?: string;
  items: OrderItem[];
  subtotal: number; // cents
  shipping: number; // cents
  total: number; // cents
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
  productId: string;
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

export interface SiteSettings {
  announcementText: string;
  shippingFee: number; // cents
  freeShippingThreshold: number; // cents
  paymentMethodEnabled: PaymentMethod;
  stripeEnabled?: boolean;
  razorpayEnabled?: boolean;
  contactEmail: string;
  whatsappNumber?: string;
  googleSheetUrl?: string;
  socialLinks: {
    instagram: string;
    whatsapp: string;
    facebook: string;
  };
  updatedAt?: string;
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
  price: number; // cents
  qty: number;
  image: string;
  stock: number;
  category?: string;
}
