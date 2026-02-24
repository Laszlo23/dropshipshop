import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { JsonLd, breadcrumbSchema } from "@/components/seo/json-ld";
import { CategoryFilters } from "@/components/product/category-filters";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { listBlogPosts } from "@/lib/blog/posts";
import { ProductGrid } from "@/components/product-grid";
import { buildMetadata } from "@/lib/seo/metadata";
import { getCategoryByHandle, listCategories, listProductsByCategory } from "@/lib/medusa";
import { theme } from "@/lib/theme";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params
}: {
  params: Promise<{ handle: string }>;
}): Promise<Metadata> {
  const { handle } = await params;
  const category = await getCategoryByHandle(handle);
  if (!category) {
    return {};
  }

  return buildMetadata({
    title: `${category.name} Collection`,
    description: category.description ?? `Shop premium ${category.name.toLowerCase()} essentials with discreet packaging.`,
    path: `/c/${category.handle}`
  });
}

export default async function CategoryPage({
  params
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const category = await getCategoryByHandle(handle);

  if (!category) {
    notFound();
  }

  const [products, categories] = await Promise.all([
    listProductsByCategory(category.id),
    listCategories()
  ]);
  const related = categories.filter((entry) => entry.handle !== category.handle).slice(0, 3);
  const breadcrumb = breadcrumbSchema([
    { name: "Home", item: theme.brand.siteUrl },
    { name: category.name, item: `${theme.brand.siteUrl}/c/${category.handle}` }
  ]);
  const relatedPosts = listBlogPosts()
    .filter((post) => post.categoryLinks.some((entry) => entry.href === `/c/${category.handle}`))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      <JsonLd data={breadcrumb} />
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">{category.name}</h1>
        <p className="text-muted-foreground">
          {category.description ?? "Explore products in this category."}
        </p>
      </div>
      <div className="flex items-center justify-between">
        <CategoryFilters />
        <div className="hidden items-center gap-2 md:flex">
          <span className="text-xs text-muted-foreground">Related categories:</span>
          {related.map((entry) => (
            <Link key={entry.id} href={`/c/${entry.handle}`} className="text-xs text-primary hover:underline">
              {entry.name}
            </Link>
          ))}
        </div>
      </div>
      <section className="rounded-2xl border border-white/10 bg-white/5 p-5 text-sm leading-7 text-muted-foreground">
        <p>
          VelvetBox curates premium {category.name.toLowerCase()} for adults who want confidence, comfort, and privacy in one seamless experience.
          Every item is selected through a quality lens: materials, finish, user comfort, and thoughtful design cues that feel elevated rather
          than generic. Whether you are exploring your first product or upgrading your routine, this collection is designed to support
          judgement-free discovery with clear guidance and discreet fulfillment.
        </p>
        <p className="mt-3">
          We focus on balance: sensual but tasteful, luxurious yet approachable, and always privacy-first. Orders are packed discreetly, payments
          are secured via trusted providers, and our support team is trained for respectful, inclusive communication. If you are unsure where to
          begin, start with our popular picks and compare vibe intensity, material feel, and wellness-focused features before checkout.
        </p>
      </section>
      <ProductGrid products={products} />
      <section className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
        <h3 className="font-medium">Popular in</h3>
        <p className="text-muted-foreground">
          Browse top collections:{" "}
          <Link href="/c/vibrators" className="text-primary hover:underline">Vibrators</Link>,{" "}
          <Link href="/c/lingerie" className="text-primary hover:underline">Lingerie</Link>,{" "}
          <Link href="/c/wellness" className="text-primary hover:underline">Wellness</Link>.
        </p>
      </section>
      {relatedPosts.length ? (
        <section className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
          <h3 className="font-medium">Guides from our blog</h3>
          <p className="text-muted-foreground">
            Learn before you buy:{" "}
            {relatedPosts.map((post, index) => (
              <span key={post.slug}>
                {index > 0 ? ", " : ""}
                <Link href={`/blog/${post.slug}`} className="text-primary hover:underline">
                  {post.title}
                </Link>
              </span>
            ))}
            .
          </p>
        </section>
      ) : null}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Category FAQ</h2>
        <Accordion type="single" collapsible className="rounded-2xl border border-white/10 bg-white/5 px-5">
          <AccordionItem value="discreet">
            <AccordionTrigger>Will my order be discreet?</AccordionTrigger>
            <AccordionContent>Yes. We use plain external packaging with privacy-first labeling.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="shipping">
            <AccordionTrigger>How quickly does this category ship?</AccordionTrigger>
            <AccordionContent>Most items dispatch within 24-48 hours when in stock.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="returns">
            <AccordionTrigger>Can I return products from this collection?</AccordionTrigger>
            <AccordionContent>Eligible unopened items can be returned per our policy terms.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="age">
            <AccordionTrigger>Is this category adults-only?</AccordionTrigger>
            <AccordionContent>Yes. You must be 18+ or legal age in your jurisdiction.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>
    </div>
  );
}
