import type { Metadata } from "next";
import { getCategories, getProducts } from "@/lib/catalog";
import { ShopCatalog } from "@/components/shop/ShopCatalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop Handmade Crochet",
  description:
    "Browse our curated collection of handmade crochet bags, cardigans, heirloom blankets, and everlasting floral bouquets.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    getProducts({ activeOnly: true }),
    getCategories(),
  ]);

  return (
    <ShopCatalog
      initialProducts={products}
      categories={categories}
      initialCategory={params.category || ""}
    />
  );
}
