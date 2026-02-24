"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";

export function MobileStickyBar() {
  const { cart } = useCart();
  const qty = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#0f0918]/95 p-3 backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-6xl gap-2">
        <Button asChild variant="outline" className="flex-1">
          <Link href="/cart">
            <ShoppingBag className="mr-2 h-4 w-4" />
            Cart ({qty})
          </Link>
        </Button>
        <Button asChild className="flex-1">
          <Link href="/#best-sellers-week">Shop Best Sellers</Link>
        </Button>
      </div>
    </div>
  );
}
