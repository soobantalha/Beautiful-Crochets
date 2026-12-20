import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getApprovedReviews,
  getProductBySlug,
  getProducts,
} from "@/lib/catalog";
import { ProductDetailClient } from "@/components/shop/ProductDetailClient";
import { BRAND } from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Piece Not Found" };
  }

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      title: `${product.title} | ${BRAND.name}`,
      description: product.description,
      images: product.images?.[0] ? [product.images[0]] : [],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const [allProducts, reviews] = await Promise.all([
    getProducts({ activeOnly: true }),
    getApprovedReviews(product.id),
  ]);

  const related = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) =>
      a.category === product.category && b.category !== product.category
        ? -1
        : 1
    )
    .slice(0, 4);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    sku: product.sku,
    image: product.images,
    brand: {
      "@type": "Brand",
      name: BRAND.name,
    },
    offers:
      product.price != null && product.price > 0
        ? {
            "@type": "Offer",
            priceCurrency: "INR",
            price: (product.price / 100).toFixed(2),
            availability:
              product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
          }
        : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        relatedProducts={related}
        initialReviews={reviews}
      />
    </>
  );
}
