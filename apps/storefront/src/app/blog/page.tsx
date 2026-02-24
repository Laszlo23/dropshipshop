import type { Metadata } from "next";
import Link from "next/link";
import { buildMetadata } from "@/lib/seo/metadata";
import { listBlogPosts } from "@/lib/blog/posts";

export const dynamic = "force-static";

export const metadata: Metadata = buildMetadata({
  title: "Blog: Guides for Vibrators, Lingerie and Wellness",
  description:
    "Read VelvetBox blog guides in German and English on vibrators, lingerie, sex toys, and intimacy wellness.",
  path: "/blog"
});

function formatDate(value: string, locale: "de" | "en") {
  return new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-US", {
    dateStyle: "medium"
  }).format(new Date(value));
}

export default function BlogIndexPage() {
  const posts = listBlogPosts();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">VelvetBox Blog</h1>
        <p className="text-muted-foreground">
          SEO-focused guides for vibrators, lingerie, sex toys, and adult wellness.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {posts.map((post) => (
          <article key={post.slug} className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <div className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-white/15 bg-white/5 px-2 py-0.5 uppercase">
                {post.locale}
              </span>
              <span>{formatDate(post.publishedAt, post.locale)}</span>
            </div>
            <h2 className="text-lg font-semibold">
              <Link href={`/blog/${post.slug}`} className="hover:underline">
                {post.title}
              </Link>
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">{post.description}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 px-2 py-0.5 text-xs">
                  {tag}
                </span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
