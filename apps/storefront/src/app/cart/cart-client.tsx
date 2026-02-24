"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/medusa";

export function CartClientPage() {
  const { cart, updateItem, removeItem, error } = useCart();
  const items = cart?.items ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Your cart</h1>
      {error ? (
        <p className="rounded border border-rose-300/30 bg-rose-500/10 p-3 text-sm text-rose-200">
          {error}
        </p>
      ) : null}
      {items.length ? (
        <div className="space-y-4">
          {items.map((item) => (
            <article key={item.id} className="rounded-lg border p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-medium">{item.title}</h2>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(item.unit_price)} each
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="rounded border px-2 py-1"
                    onClick={() => updateItem(item.id, Math.max(1, item.quantity - 1))}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    className="rounded border px-2 py-1"
                    onClick={() => updateItem(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="rounded border px-2 py-1 text-xs"
                    onClick={() => removeItem(item.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
          <div className="flex items-center justify-between border-t pt-4">
            <p className="text-lg font-semibold">
              Total {formatCurrency(cart?.total ?? 0, cart?.currency_code ?? "usd")}
            </p>
            <Button asChild>
              <Link href="/checkout">Proceed to checkout</Link>
            </Button>
          </div>
        </div>
      ) : (
        <p className="text-muted-foreground">Your cart is empty.</p>
      )}
    </div>
  );
}
