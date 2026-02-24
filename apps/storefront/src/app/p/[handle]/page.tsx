import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbSchema } from "@/components/seo/json-ld";
import { ProductBenefits, ProductSpecs, ShippingReturnsBlock } from "@/components/product/product-details";
import { ProductGallery } from "@/components/product-gallery";
import { ProductGrid } from "@/components/product-grid";
import { ProductPurchasePanel } from "@/components/product-purchase-panel";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatCurrency, getProductByHandle, listProducts } from "@/lib/medusa";
import { productSchema } from "@/lib/schema/builders";
import { theme } from "@/lib/theme";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProductByHandle(handle);
  if (!product) {
    return {};
  }
  const image = product.thumbnail ?? product.images?.[0]?.url;
  return buildMetadata({
    title: product.title,
    description: product.description ?? `Buy ${product.title} with discreet shipping and secure checkout.`,
    path: `/p/${product.handle}`,
    images: image ? [image] : undefined
  });
}

export default async function ProductPage({
  params
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) {
    notFound();
  }

  const allProducts = await listProducts();
  const pairsWellWith = allProducts.filter((entry) => entry.handle !== product.handle).slice(0, 3);
  const images = [product.thumbnail, ...(product.images ?? []).map((image) => image.url)].filter(
    Boolean
  ) as string[];
  const firstPrice = product.variants?.[0]?.prices?.[0];
  const sku = product.variants?.[0]?.id;
  const breadcrumb = breadcrumbSchema([
    { name: "Home", item: theme.brand.siteUrl },
    { name: "Product", item: `${theme.brand.siteUrl}/p/${product.handle}` }
  ]);
  const schema = productSchema({
    name: product.title,
    description: product.description,
    images,
    sku,
    price: firstPrice ? firstPrice.amount / 100 : undefined,
    currencyCode: firstPrice?.currency_code,
    url: `${theme.brand.siteUrl}/p/${product.handle}`
  });

  return (
    <div className="space-y-10">
      <JsonLd data={[breadcrumb, schema]} />
      <div className="grid gap-10 md:grid-cols-2">
        <ProductGallery title={product.title} images={images} />
        <section className="space-y-6">
          <div className="space-y-2">
            <h1 className="text-3xl font-semibold">{product.title}</h1>
            <p className="text-xl">
              {firstPrice
                ? formatCurrency(firstPrice.amount, firstPrice.currency_code)
                : "Price unavailable"}
            </p>
            <p className="text-sm text-muted-foreground">{product.description}</p>
          </div>
          <ProductPurchasePanel variants={product.variants ?? []} />
          <ProductBenefits />
          <ProductSpecs sku={sku} />
          <ShippingReturnsBlock />
        </section>
      </div>
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold">Pairs well with</h2>
        <ProductGrid products={pairsWellWith} />
      </section>
      <section className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
        <h3 className="font-medium">Related categories</h3>
        <p className="text-muted-foreground">
          Explore <Link href="/c/vibrators" className="text-primary hover:underline">vibrators</Link>,{" "}
          <Link href="/c/lingerie" className="text-primary hover:underline">lingerie</Link>, and{" "}
          <Link href="/c/wellness" className="text-primary hover:underline">wellness</Link>.
        </p>
      </section>
    </div>
  );
}
