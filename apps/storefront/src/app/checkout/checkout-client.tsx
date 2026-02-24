"use client";

import { useEffect, useState } from "react";
import { createCheckoutSession } from "@/lib/medusa";

const CART_STORAGE_KEY = "dropshipshop_cart_id";

export function CheckoutClientPage() {
  const [message, setMessage] = useState("Preparing your secure Stripe checkout...");

  useEffect(() => {
    const redirectToCheckout = async () => {
      try {
        const cartId = localStorage.getItem(CART_STORAGE_KEY);
        if (!cartId) {
          setMessage("Your cart is empty.");
          return;
        }
        const session = await createCheckoutSession(cartId);
        window.location.assign(session.url);
      } catch (error) {
        setMessage(
          error instanceof Error
            ? error.message
            : "Unable to start checkout. Please try again."
        );
      }
    };

    void redirectToCheckout();
  }, []);

  return (
    <div className="mx-auto max-w-xl rounded-lg border p-8 text-center">
      <h1 className="text-2xl font-semibold">Checkout</h1>
      <p className="mt-3 text-muted-foreground">{message}</p>
    </div>
  );
}
