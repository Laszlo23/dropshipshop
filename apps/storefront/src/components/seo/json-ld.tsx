import {
  breadcrumbSchema as buildBreadcrumbSchema,
  organizationSchema,
  websiteSchema
} from "@/lib/schema/builders";

export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function websiteSchemas(siteUrl: string) {
  return [organizationSchema(siteUrl), websiteSchema(siteUrl)];
}

export function breadcrumbSchema(items: Array<{ name: string; item: string }>) {
  return buildBreadcrumbSchema(items);
}
