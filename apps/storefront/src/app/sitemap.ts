import type { MetadataRoute } from "next";
import { listCategories, listProducts } from "@/lib/medusa";
import { listBlogPosts } from "@/lib/blog/posts";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001";
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  const posts = listBlogPosts();
  const now = new Date();

  return [
    { url: `${siteUrl}/`, changeFrequency: "daily", priority: 1, lastModified: now },
    { url: `${siteUrl}/legal`, changeFrequency: "monthly", priority: 0.5, lastModified: now },
    { url: `${siteUrl}/blog`, changeFrequency: "weekly", priority: 0.7, lastModified: now },
    ...categories.map((category) => ({
      url: `${siteUrl}/c/${category.handle}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
      lastModified: now
    })),
    ...posts.map((post) => ({
      url: `${siteUrl}/blog/${post.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.6,
      lastModified: new Date(post.updatedAt ?? post.publishedAt)
    })),
    ...products.map((product) => ({
      url: `${siteUrl}/p/${product.handle}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
      lastModified: now
    }))
  ];
}
