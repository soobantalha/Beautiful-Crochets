import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/catalog";
import { Hero } from "@/components/marketing/Hero";
import {
  BestSellersCarousel,
  BrandStoryStrip,
  CustomOrdersBanner,
  FeaturedCategories,
  GalleryStrip,
  NewsletterBand,
  TestimonialsMarquee,
} from "@/components/marketing/HomeSections";
import { BRAND } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description:
    "Luxury small-batch handmade crochet totes, cardigans, heirloom blankets, and everlasting floral bouquets crafted with organic yarns.",
};

export default async function HomePage() {
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts({ activeOnly: true }),
  ]);

  const bestSellers = allProducts.filter((p) => p.featured).length
    ? allProducts.filter((p) => p.featured)
    : allProducts.slice(0, 6);

  return (
    <>
      <Hero />
      <BrandStoryStrip />
      <FeaturedCategories categories={categories} />
      <BestSellersCarousel products={bestSellers} />
      <CustomOrdersBanner />
      <TestimonialsMarquee />
      <GalleryStrip />
      <NewsletterBand />
    </>
  );
}
