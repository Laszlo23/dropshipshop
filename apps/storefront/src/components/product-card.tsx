"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { Badge } from "@/components/ui/badge";
import {
  formatCurrency,
  isLikelyMockVariantId,
  isMockMode,
  type Product
} from "@/lib/medusa";

export function ProductCard({ product }: { product: Product }) {
  const firstPrice = product.variants?.[0]?.prices?.[0];
  const image = product.thumbnail ?? product.images?.[0]?.url;
  const defaultVariant = product.variants?.[0];
  const disableQuickAdd = isMockMode() || isLikelyMockVariantId(defaultVariant?.id);

  return (
    <motion.article
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 280, damping: 20 }}
      className="overflow-hidden rounded-2xl border border-white/10 bg-white/5"
    >
      <Link href={`/p/${product.handle}`}>
        <div className="aspect-square w-full bg-muted">
          {image ? (
            <Image
              src={image}
              alt={product.title}
              width={600}
              height={600}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : null}
        </div>
      </Link>
      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-3">
          <Link href={`/p/${product.handle}`} className="line-clamp-1 font-medium">
            {product.title}
          </Link>
          <Badge className="border-white/20 bg-white/10">Discrete packaging</Badge>
        </div>
        <div className="inline-flex items-center gap-1 text-xs text-amber-300">
          {Array.from({ length: 5 }).map((_, index) => (
            <Star key={index} className="h-3.5 w-3.5 fill-current" />
          ))}
          <span className="ml-1 text-muted-foreground">(4.9)</span>
        </div>
        <p className="text-sm text-muted-foreground">
          {firstPrice
            ? formatCurrency(firstPrice.amount, firstPrice.currency_code)
            : "Price unavailable"}
        </p>
        <div className="pt-1">
          <AddToCartButton
            variantId={disableQuickAdd ? undefined : defaultVariant?.id}
            quantity={1}
            disabledReason={disableQuickAdd ? "Quick add unavailable in demo mode" : undefined}
          />
        </div>
      </div>
    </motion.article>
  );
}
