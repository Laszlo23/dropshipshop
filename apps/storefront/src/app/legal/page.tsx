import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Legal & Policies",
  description: "Privacy, terms, shipping, and returns policies for VelvetBox.",
  path: "/legal"
});

export default function LegalPage() {
  return (
    <div className="space-y-10">
      <h1 className="text-3xl font-semibold">Legal</h1>

      <section className="space-y-2">
        <h2 className="text-xl font-medium">Privacy policy</h2>
        <p className="text-sm text-muted-foreground">
          We collect only what is required to fulfill orders, process payments, and
          comply with law. Payment processing is handled by Stripe.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-medium">Terms of service</h2>
        <p className="text-sm text-muted-foreground">
          You confirm legal purchasing age and compliance with your local laws when
          placing an order.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-medium">Shipping policy</h2>
        <p className="text-sm text-muted-foreground">
          We ship in discreet packaging. International delivery times and customs checks
          vary by country.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-medium">Returns policy</h2>
        <p className="text-sm text-muted-foreground">
          Due to hygiene constraints, opened intimate products are not returnable unless
          faulty.
        </p>
      </section>
    </div>
  );
}
