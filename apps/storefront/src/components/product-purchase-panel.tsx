"use client";

import { useState } from "react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { QuantityInput } from "@/components/quantity-input";
import { VariantSelector } from "@/components/variant-selector";
import { isLikelyMockVariantId, isMockMode } from "@/lib/medusa";

type Variant = {
  id: string;
  title: string;
};

export function ProductPurchasePanel({ variants }: { variants: Variant[] }) {
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(variants[0]?.id);
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="space-y-4 pb-20 md:pb-0">
      <VariantSelector
        variants={variants}
        selectedVariantId={selectedVariant}
        onChange={setSelectedVariant}
      />
      <div className="space-y-2">
        <p className="text-sm font-medium">Quantity</p>
        <QuantityInput value={quantity} onChange={setQuantity} />
      </div>
      <div className="hidden md:block">
        <AddToCartButton
          variantId={selectedVariant}
          quantity={quantity}
          disabledReason={
            isMockMode() || isLikelyMockVariantId(selectedVariant)
              ? "Checkout disabled in mock mode"
              : undefined
          }
        />
      </div>
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-[#120a1c]/95 p-4 backdrop-blur md:hidden">
        <AddToCartButton
          variantId={selectedVariant}
          quantity={quantity}
          disabledReason={
            isMockMode() || isLikelyMockVariantId(selectedVariant)
              ? "Checkout disabled in mock mode"
              : undefined
          }
        />
      </div>
    </div>
  );
}
