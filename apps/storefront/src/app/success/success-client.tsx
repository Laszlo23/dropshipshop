"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";
import { getCheckoutSessionStatus } from "@/lib/medusa";

export function SuccessClient({ sessionId }: { sessionId?: string }) {
  const { clearCart } = useCart();
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [isPaid, setIsPaid] = useState<boolean>(!sessionId);
  const [message, setMessage] = useState<string>();

  useEffect(() => {
    if (!sessionId) {
      setLoading(false);
      setMessage("Missing checkout session reference. If payment completed, contact support.");
      return;
    }

    const run = async () => {
      try {
        const status = await getCheckoutSessionStatus(sessionId);
        if (status.paid) {
          await clearCart();
          setIsPaid(true);
          setMessage("Payment succeeded and your order is now processing.");
        } else {
          setIsPaid(false);
          setMessage("Payment is not confirmed yet. Please refresh in a moment.");
        }
      } catch (error) {
        setIsPaid(false);
        setMessage(error instanceof Error ? error.message : "Unable to verify your order.");
      } finally {
        setLoading(false);
      }
    };

    void run();
  }, [clearCart, sessionId]);

  const title = useMemo(() => {
    if (loading) return "Verifying your order...";
    return isPaid ? "Order confirmed" : "Order verification pending";
  }, [isPaid, loading]);

  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-lg border p-8">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">
        {message ??
          "Payment succeeded and your order is now processing. A confirmation email is sent shortly."}
      </p>
      <div className="pt-2">
        <Button asChild variant={isPaid ? "default" : "outline"}>
          <Link href={isPaid ? "/" : "/cart"}>{isPaid ? "Continue shopping" : "Back to cart"}</Link>
        </Button>
      </div>
    </div>
  );
}
