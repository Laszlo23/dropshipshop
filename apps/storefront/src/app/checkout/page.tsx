import type { Metadata } from "next";
import { CheckoutClientPage } from "@/app/checkout/checkout-client";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Secure Checkout",
  description: "Complete your VelvetBox order with secure Stripe checkout.",
  path: "/checkout"
});

export default function CheckoutPage() {
  return <CheckoutClientPage />;
}
