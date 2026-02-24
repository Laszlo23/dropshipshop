"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart-provider";

export function AddToCartButton({
  variantId,
  quantity,
  disabledReason
}: {
  variantId?: string;
  quantity: number;
  disabledReason?: string;
}) {
  const { addItem, loading } = useCart();
  const [status, setStatus] = useState<{ type: "success" | "error"; text: string }>();

  return (
    <motion.div whileTap={{ scale: 0.98 }} className="space-y-2">
      <Button
        disabled={!variantId || loading || Boolean(disabledReason)}
        onClick={async () => {
          if (!variantId) {
            return;
          }
          const result = await addItem(variantId, quantity);
          if (!result.ok) {
            setStatus({ type: "error", text: result.error ?? "Unable to add item" });
            setTimeout(() => setStatus(undefined), 2400);
            return;
          }
          setStatus({ type: "success", text: "Added to cart" });
          setTimeout(() => setStatus(undefined), 1400);
        }}
      >
        Add to cart
      </Button>
      {disabledReason ? <p className="text-xs text-muted-foreground">{disabledReason}</p> : null}
      <AnimatePresence>
        {status ? (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10 }}
            className={`fixed right-4 top-20 z-50 rounded-md border px-3 py-2 text-xs shadow-lg ${
              status.type === "success"
                ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-200"
                : "border-rose-300/30 bg-rose-500/20 text-rose-100"
            }`}
          >
            {status.text}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </motion.div>
  );
}
