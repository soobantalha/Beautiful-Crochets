import type { Metadata } from "next";
import {
  getApprovedReviews,
  getCategories,
  getProducts,
  getSiteSettings,
} from "@/lib/catalog";
import { Hero } from "@/components/marketing/Hero";
import {
  FloatingWoolShowcase,
  StitchDivider,
  WoolTickerStrip,
} from "@/components/marketing/CrochetAmbience";
import {
  BestSellersCarousel,
  BrandStoryStrip,
  CustomOrdersBanner,
  FeaturedCategories,
  GalleryStrip,
  NewsletterBand,
  TestimonialsMarquee,
} from "@/components/marketing/HomeSections";
import { BRAND, DEFAULT_SITE_CONTENT } from "@/lib/constants";

export const revalidate = 30;

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description:
    "Handmade crochet display gallery and studio bookings by Beautiful Crochets.",
};

export default async function HomePage() {
  const [categories, allProducts, settings, reviews] = await Promise.all([
    getCategories(),
    getProducts({ activeOnly: true }),
    getSiteSettings(),
    getApprovedReviews(),
  ]);

  const content = settings.content || DEFAULT_SITE_CONTENT;
  const featured = allProducts.filter((p) => p.featured).length
    ? allProducts.filter((p) => p.featured)
    : allProducts.slice(0, 6);

  return (
    <>
      <Hero content={content} />
      <WoolTickerStrip />
      <BrandStoryStrip content={content} />
      <FloatingWoolShowcase content={content} />
      <StitchDivider />
      <FeaturedCategories categories={categories} content={content} />
      <BestSellersCarousel products={featured} content={content} />
      <StitchDivider />
      <CustomOrdersBanner content={content} />
      <TestimonialsMarquee reviews={reviews} content={content} />
      <GalleryStrip content={content} />
      <NewsletterBand content={content} />
    </>
  );
}
