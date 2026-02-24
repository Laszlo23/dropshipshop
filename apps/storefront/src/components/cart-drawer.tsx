"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/medusa";

export function CartDrawer() {
  const { cart, error } = useCart();
  const [open, setOpen] = useState(false);

  const qty = cart?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <ShoppingBag className="mr-2 h-4 w-4" />
          Cart ({qty})
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Your cart</DialogTitle>
          <DialogDescription>Review your items before checkout.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {error ? (
            <p className="rounded border border-rose-300/30 bg-rose-500/10 p-2 text-xs text-rose-200">
              {error}
            </p>
          ) : null}
          {cart?.items?.length ? (
            cart.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between border-b pb-2">
                <div>
                  <p className="text-sm font-medium">{item.title}</p>
                  <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm">{formatCurrency(item.unit_price * item.quantity)}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
          )}
        </div>
        <div className="flex items-center justify-between pt-2">
          <p className="font-medium">
            Total: {formatCurrency(cart?.total ?? 0, cart?.currency_code ?? "usd")}
          </p>
          <Button asChild>
            <Link href="/cart" onClick={() => setOpen(false)}>
              View cart
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
