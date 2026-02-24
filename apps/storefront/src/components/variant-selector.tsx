"use client";

import { cn } from "@/lib/utils";

type Variant = {
  id: string;
  title: string;
};

export function VariantSelector({
  variants,
  selectedVariantId,
  onChange
}: {
  variants: Variant[];
  selectedVariantId?: string;
  onChange: (variantId: string) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Variant</p>
      <div className="flex flex-wrap gap-2">
        {variants.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => onChange(variant.id)}
            className={cn(
              "rounded border px-3 py-2 text-sm",
              selectedVariantId === variant.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border"
            )}
          >
            {variant.title}
          </button>
        ))}
      </div>
    </div>
  );
}
