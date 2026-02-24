import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd, breadcrumbSchema } from "@/components/seo/json-ld";
import { getBlogPostBySlug, listBlogPosts } from "@/lib/blog/posts";
import { buildMetadata } from "@/lib/seo/metadata";
import { blogPostingSchema } from "@/lib/schema/builders";
import { theme } from "@/lib/theme";

export const dynamic = "force-static";

export function generateStaticParams() {
  return listBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) {
    return {};
  }
  return buildMetadata({
    title: post.title,
    description: post.description,
    path: `/blog/${post.slug}`
  });
}

function formatDate(value: string, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-US", {
    dateStyle: "long"
  }).format(new Date(value));
}

export default async function BlogDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const url = `${theme.brand.siteUrl}/blog/${post.slug}`;
  const breadcrumb = breadcrumbSchema([
    { name: "Home", item: theme.brand.siteUrl },
    { name: "Blog", item: `${theme.brand.siteUrl}/blog` },
    { name: post.title, item: url }
  ]);
  const blogSchema = blogPostingSchema({
    headline: post.title,
    description: post.description,
    url,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    inLanguage: post.locale,
    keywords: [post.keywordFocus, ...post.tags]
  });

  return (
    <article className="mx-auto max-w-3xl space-y-8">
      <JsonLd data={[breadcrumb, blogSchema]} />
      <header className="space-y-3">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {post.locale} · {formatDate(post.publishedAt, post.locale)}
        </p>
        <h1 className="text-3xl font-semibold">{post.title}</h1>
        <p className="text-base text-muted-foreground">{post.description}</p>
      </header>

      <section className="space-y-4 rounded-2xl border border-white/10 bg-white/5 p-6">
        <p className="leading-7 text-muted-foreground">{post.intro}</p>
        {post.sections.map((section) => (
          <div key={section.heading} className="space-y-2">
            <h2 className="text-xl font-semibold">{section.heading}</h2>
            <p className="leading-7 text-muted-foreground">{section.body}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold">FAQ</h2>
        {post.faq.map((item) => (
          <div key={item.question}>
            <h3 className="font-medium">{item.question}</h3>
            <p className="text-sm leading-6 text-muted-foreground">{item.answer}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3 rounded-2xl border border-white/10 bg-white/5 p-6">
        <h2 className="text-xl font-semibold">Related categories</h2>
        <div className="flex flex-wrap gap-2">
          {post.categoryLinks.map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              className="rounded-full border border-white/15 px-3 py-1 text-sm transition hover:bg-white/10"
            >
              {entry.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="text-sm text-muted-foreground">
        <Link href="/blog" className="hover:underline">
          Back to blog index
        </Link>
      </section>
    </article>
  );
}
