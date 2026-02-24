import Stripe from "stripe";

const stripeSecret = process.env.STRIPE_SECRET_KEY;

if (!stripeSecret) {
  console.warn("STRIPE_SECRET_KEY is not set. Stripe actions will fail.");
}

export const stripe = new Stripe(stripeSecret ?? "sk_test_placeholder", {
  apiVersion: "2024-06-20"
});
