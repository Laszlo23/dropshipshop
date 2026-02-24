import type { Metadata } from "next";
import { CartClientPage } from "@/app/cart/cart-client";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Cart",
  description: "Review your selected items and continue to secure checkout.",
  path: "/cart"
});

export default function CartPage() {
  return <CartClientPage />;
}
