import type { Metadata } from "next";
import { HomeLanding } from "@/components/home/home-landing";
import { JsonLd, websiteSchemas } from "@/components/seo/json-ld";
import { listProducts } from "@/lib/medusa";
import { buildMetadata } from "@/lib/seo/metadata";
import { theme } from "@/lib/theme";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "Premium Intimacy & Wellness Shop",
  description:
    "Shop premium intimacy essentials with discreet packaging, secure checkout, and judgement-free support.",
  path: "/"
});

export default async function HomePage() {
  const products = await listProducts();

  return (
    <>
      <JsonLd data={websiteSchemas(theme.brand.siteUrl)} />
      <HomeLanding products={products} />
    </>
  );
}
