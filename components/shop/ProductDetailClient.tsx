"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Maximize2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { Product, Review } from "@/types";
import { formatDate, formatPrice, cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";
import { useAuth } from "@/components/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/primitives";
import { ProductCard } from "@/components/shop/ProductCard";

export function ProductDetailClient({
  product,
  relatedProducts,
  initialReviews,
}: {
  product: Product;
  relatedProducts: Product[];
  initialReviews: Review[];
}) {
  const router = useRouter();
  const addItem = useCartStore((s) => s.addItem);
  const { user, signIn, getIdToken } = useAuth();

  const images = product.images?.length
    ? product.images
    : ["/products/sample-tote/main.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [qty, setQty] = useState(1);

  const [reviews] = useState<Review[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState("");
  const [reviewBody, setReviewBody] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      qty,
      image: images[0],
      stock: product.stock,
      category: product.category,
    });
    toast.success(`Added ${qty} × ${product.title} to your bag`);
  };

  const handleBuyNow = async () => {
    if (outOfStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        title: product.title,
        price: product.price,
        qty,
        image: images[0],
        stock: product.stock,
        category: product.category,
      },
      false
    );

    if (!user) {
      const signedProfile = await signIn();
      if (!signedProfile) return;
    }

    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signIn();
      return;
    }

    setSubmittingReview(true);
    try {
      const token = await getIdToken();
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product.id,
          productTitle: product.title,
          rating,
          title: reviewTitle,
          body: reviewBody,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to submit review");

      setReviewTitle("");
      setReviewBody("");
      setReviewSubmitted(true);
      toast.success("Thank you! Your review has been submitted for approval.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not submit review"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--primary)]">
          Home
        </Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-[var(--primary)]">
          Shop
        </Link>
        <span>/</span>
        <span className="text-[var(--text)] font-medium truncate">
          {product.title}
        </span>
      </nav>

      {/* Main 2-column Gallery & Info */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[#F4ECE1] dark:bg-[#231C17] shadow-luxury">
            <Image
              src={images[activeIndex]}
              alt={product.title}
              fill
              priority
              className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
            />
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen image preview"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)]/85 text-[var(--text)] backdrop-blur-md transition-transform hover:scale-105 cursor-pointer shadow-sm"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveIndex(i)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-2xl border-2 transition-all cursor-pointer",
                    activeIndex === i
                      ? "border-[#C08457] scale-[1.02]"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <Image
                    src={img}
                    alt={`${product.title} thumbnail ${i + 1}`}
                    fill
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details */}
        <div className="lg:col-span-5 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">
              {product.category.replace("-", " & ")}
            </Badge>
            {product.featured && (
              <Badge variant="caramel" className="gap-1">
                <Sparkles className="h-3 w-3" />
                Atelier Signature
              </Badge>
            )}
            <span className="text-xs text-[var(--muted)]">SKU: {product.sku}</span>
          </div>

          <h1 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">
            {product.title}
          </h1>

          <div className="flex items-baseline gap-3">
            <span className="font-display text-3xl font-semibold text-[var(--text)]">
              {formatPrice(product.price)}
            </span>
            {product.price != null &&
              product.compareAtPrice != null &&
              product.compareAtPrice > product.price && (
              <span className="text-lg text-[var(--muted)] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          <p className="text-base leading-relaxed text-[var(--muted)]">
            {product.longDescription || product.description}
          </p>

          {/* Stock indicator */}
          <div className="flex items-center gap-2 text-sm">
            {outOfStock ? (
              <Badge variant="error">Currently Sold Out</Badge>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[var(--success)] font-medium">
                <CheckCircle2 className="h-4 w-4" />
                In Studio Stock ({product.stock} ready to ship)
              </span>
            )}
          </div>

          {/* Quantity + CTAs */}
          {!outOfStock && (
            <div className="space-y-4 pt-2">
              <div className="flex items-center gap-4">
                <span className="text-xs font-semibold uppercase tracking-widest text-[var(--muted)]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-[var(--border-warm)] bg-[var(--surface)] px-2 py-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="p-2 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-semibold">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() =>
                      setQty((q) => Math.min(product.stock, q + 1))
                    }
                    className="p-2 text-[var(--muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleAddToCart}
                  className="w-full"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag
                </Button>
                <Button
                  type="button"
                  size="lg"
                  variant="primary"
                  onClick={handleBuyNow}
                  className="w-full"
                >
                  Buy Now
                </Button>
              </div>
              {!user && (
                <p className="text-xs text-[var(--muted)]">
                  “Buy Now” prompts a quick Google Sign-In so your order is
                  saved to your account.
                </p>
              )}
            </div>
          )}

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[var(--border-warm)] bg-[var(--surface)] p-4 text-xs">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 shrink-0 text-[var(--primary)]" />
              <span>Instagram DM Concierge</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--primary)]" />
              <span>100% Handcrafted Guarantee</span>
            </div>
          </div>

          {/* Materials & Care Accordion */}
          <Accordion type="single" collapsible defaultValue="materials" className="pt-2">
            <AccordionItem value="materials">
              <AccordionTrigger>Materials & Provenance</AccordionTrigger>
              <AccordionContent>{product.materials}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="care">
              <AccordionTrigger>Heirloom Care Instructions</AccordionTrigger>
              <AccordionContent>{product.care}</AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>Packaging & Delivery</AccordionTrigger>
              <AccordionContent>
                Dispatched carefully after personal review and confirmation on
                Instagram DM.
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          {/* Tags */}
          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {product.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/shop`}
                  className="rounded-full border border-[var(--border-warm)] px-3 py-1 text-xs text-[var(--muted)] hover:border-[var(--primary)]"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-20 border-t border-[var(--border-warm)] pt-16">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
              Collector Reviews
            </p>
            <h2 className="font-display text-3xl font-medium">
              Notes From Our Patrons
            </h2>

            {reviewSubmitted ? (
              <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6">
                <p className="font-medium text-[var(--success)]">
                  Thank you for sharing your review!
                </p>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  Our studio team approves new reviews shortly to keep feedback
                  authentic.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleReviewSubmit}
                className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 space-y-4 shadow-sm"
              >
                <h3 className="font-display text-lg font-medium">
                  Write a Review
                </h3>
                <div>
                  <Label>Rating</Label>
                  <div className="mt-2 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        aria-label={`Rate ${star} stars`}
                        className="cursor-pointer p-0.5"
                      >
                        <Star
                          className={cn(
                            "h-5 w-5",
                            star <= rating
                              ? "fill-[#C08457] text-[#C08457]"
                              : "text-[var(--muted)]/40"
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="review-title">Headline</Label>
                  <Input
                    id="review-title"
                    required
                    placeholder="e.g. Exquisite craftsmanship"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="review-body">Your Experience</Label>
                  <Textarea
                    id="review-body"
                    required
                    placeholder="Tell others about the texture, sizing, and feel..."
                    value={reviewBody}
                    onChange={(e) => setReviewBody(e.target.value)}
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={submittingReview}
                  className="w-full"
                >
                  {user
                    ? submittingReview
                      ? "Submitting..."
                      : "Submit Review"
                    : "Sign In with Google to Review"}
                </Button>
              </form>
            )}
          </div>

          <div className="lg:col-span-7 space-y-4">
            {reviews.length === 0 ? (
              <div className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-10 text-center">
                <p className="font-display text-xl font-medium">
                  No published reviews yet
                </p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Be the first collector to leave a note on this handmade piece.
                </p>
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 text-[#C08457]">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-[var(--muted)]">
                      {formatDate(rev.createdAt)}
                    </span>
                  </div>
                  <h4 className="mt-3 font-display text-lg font-medium">
                    {rev.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
                    {rev.body}
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[var(--text)]">
                    — {rev.userName}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 border-t border-[var(--border-warm)] pt-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--primary)]">
                Pairs Beautifully With
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium">
                Related Atelier Pieces
              </h2>
            </div>
            <Link href="/shop" className="link-underline text-sm font-medium">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14100D]/90 p-4 backdrop-blur-md"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close lightbox"
            className="absolute right-6 top-6 rounded-full bg-white/15 p-3 text-white hover:bg-white/25 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative h-[80vh] w-full max-w-3xl overflow-hidden rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[activeIndex]}
              alt={product.title}
              fill
              className="object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
