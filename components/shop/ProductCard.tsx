"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { formatPrice, cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";
import { Badge } from "@/components/ui/card";

export function ProductCard({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const addItem = useCartStore((s) => s.addItem);

  const primaryImage = product.images[0] || "/logo.jpg";
  const secondaryImage = product.images[1] || primaryImage;
  const hasSecond = secondaryImage !== primaryImage;
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      title: product.title,
      price: product.price,
      qty: 1,
      image: primaryImage,
      stock: product.stock,
      category: product.category,
    });
    toast.success(`Added ${product.title} to your bag`);
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-3xl border border-[var(--border-warm)] bg-[var(--surface)] shadow-luxury transition-all duration-500 hover:-translate-y-1.5",
        className
      )}
    >
      <Link
        href={`/shop/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-[#F4ECE1] dark:bg-[#231C17]"
      >
        <Image
          src={primaryImage}
          alt={product.title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          className={cn(
            "object-cover transition-all duration-700 ease-out group-hover:scale-105",
            hasSecond && "group-hover:opacity-0"
          )}
        />
        {hasSecond && (
          <Image
            src={secondaryImage}
            alt={`${product.title} alternate detail`}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
            className="object-cover opacity-0 transition-all duration-700 ease-out group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        {/* Top badges */}
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
          {product.featured && (
            <Badge variant="caramel" className="gap-1 shadow-sm">
              <Sparkles className="h-3 w-3" />
              Atelier Pick
            </Badge>
          )}
          {product.price != null &&
            product.compareAtPrice != null &&
            product.compareAtPrice > product.price && (
            <Badge variant="default" className="bg-[var(--surface)]/90 backdrop-blur-sm">
              Save {Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)}%
            </Badge>
          )}
          {outOfStock && <Badge variant="error">Sold Out</Badge>}
        </div>

        {/* Quick Add Button */}
        {!outOfStock && (
          <button
            type="button"
            onClick={handleQuickAdd}
            aria-label={`Quick add ${product.title} to bag`}
            className="absolute bottom-3.5 right-3.5 flex h-10 items-center gap-1.5 rounded-full bg-[#2A211B]/92 px-4 text-xs font-medium text-[#FAF6F0] opacity-0 backdrop-blur-md transition-all duration-300 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 hover:bg-[#C08457] cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Quick Add
          </button>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--muted)]">
            {product.category.replace("-", " & ")}
          </p>
          <Link href={`/shop/${product.slug}`}>
            <h3 className="mt-1.5 font-display text-lg font-medium leading-snug text-[var(--text)] transition-colors group-hover:text-[var(--primary)]">
              {product.title}
            </h3>
          </Link>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--muted)]">
            {product.description}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--border-warm)]">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-base font-semibold text-[var(--text)]">
              {formatPrice(product.price)}
            </span>
            {product.price != null &&
              product.compareAtPrice != null &&
              product.compareAtPrice > product.price && (
              <span className="text-xs text-[var(--muted)] line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>
          {product.stock > 0 && product.stock <= 4 && (
            <span className="text-[11px] font-medium text-[#C08457]">
              Only {product.stock} left
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
