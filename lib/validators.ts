import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  phone: z
    .string()
    .min(7, "Please enter a valid phone number (e.g. +91 98765 43210)"),
  line1: z.string().min(4, "Street address is required"),
  line2: z.string().optional(),
  city: z.string().min(2, "City is required"),
  state: z.string().optional(),
  country: z.string().min(2, "Country is required"),
  postalCode: z.string().min(3, "Postal code is required"),
});

export const measurementsSchema = z
  .object({
    wristOrHand: z.string().max(80).optional(),
    bustOrChest: z.string().max(80).optional(),
    waistOrHip: z.string().max(80).optional(),
    lengthOrHeight: z.string().max(80).optional(),
    sleeveOrShoulder: z.string().max(80).optional(),
    otherMeasurements: z.string().max(400).optional(),
  })
  .optional();

export const checkoutSchema = z.object({
  shippingAddress: shippingAddressSchema,
  instagramHandle: z.string().max(80).optional(),
  measurements: measurementsSchema,
  paymentMethod: z
    .enum(["review_instagram", "cod", "stripe", "razorpay"])
    .default("review_instagram"),
  notes: z.string().max(1000).optional(),
});

export const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name"),
  email: z.string().email("Please enter a valid email address"),
  subject: z.string().min(3, "Please enter a subject"),
  body: z.string().min(10, "Message must be at least 10 characters"),
});

export const customOrderSchema = z.object({
  name: z.string().min(2, "Your name is required"),
  email: z.string().email("Valid email address is required"),
  phone: z.string().min(7, "Valid phone number is required").optional().or(z.literal("")),
  instagramHandle: z.string().max(80).optional(),
  productType: z.string().min(2, "Please choose a piece type"),
  colors: z.array(z.string()).min(1, "Select at least one yarn color"),
  size: z.string().min(1, "Size or dimensions are required"),
  deadline: z.string().min(2, "Preferred timeline is required"),
  budget: z.string().optional().or(z.literal("")),
  notes: z.string().min(10, "Share a few details about your vision"),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().min(2, "Review title is required").max(100),
  body: z.string().min(10, "Please write at least 10 characters").max(1000),
});

export const productSchema = z.object({
  title: z.string().min(2, "Product title is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().min(5, "Short description is required"),
  longDescription: z.string().optional().default(""),
  price: z.number().int().min(0).nullable().optional(),
  compareAtPrice: z.number().int().min(0).nullable().optional(),
  stock: z.number().int().min(0, "Stock cannot be negative"),
  sku: z.string().min(1, "SKU is required"),
  category: z.string().min(1, "Category is required"),
  tags: z.array(z.string()),
  materials: z.string().min(2, "Materials info is required"),
  care: z.string().min(2, "Care instructions are required"),
  images: z.array(z.string()).min(1, "At least one product image is required"),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const categorySchema = z.object({
  name: z.string().min(2, "Category name is required"),
  slug: z.string().min(2, "Slug is required"),
  description: z.string().min(5, "Description is required"),
  image: z.string().min(1, "Category image is required"),
});

export const siteContentSchema = z.record(z.string(), z.string());

export const siteSettingsSchema = z.object({
  announcementText: z.string().min(1, "Announcement text is required"),
  shippingFee: z.number().int().min(0),
  freeShippingThreshold: z.number().int().min(0),
  paymentMethodEnabled: z.enum([
    "review_instagram",
    "cod",
    "stripe",
    "razorpay",
  ]),
  stripeEnabled: z.boolean().optional(),
  razorpayEnabled: z.boolean().optional(),
  contactEmail: z.string().email(),
  googleSheetUrl: z.string().optional(),
  socialLinks: z.object({
    instagram: z.string().url().or(z.literal("")),
    facebook: z.string().url().or(z.literal("")),
  }),
  content: siteContentSchema.optional(),
});
