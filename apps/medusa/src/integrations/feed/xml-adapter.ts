import { XMLParser } from "fast-xml-parser";
import { mapField, splitImages } from "./mapping.ts";
import type { FeedMapping, NormalizedProduct } from "./types.ts";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: ""
});

export function parseXmlFeed(content: string, mapping: FeedMapping): NormalizedProduct[] {
  const parsed = parser.parse(content) as Record<string, unknown>;
  const products = extractRecords(parsed);
  return normalizeRecords(products, mapping);
}

function extractRecords(parsed: Record<string, unknown>): Array<Record<string, string>> {
  const candidate =
    (parsed.products as any)?.product ??
    (parsed.feed as any)?.item ??
    (parsed.catalog as any)?.product ??
    [];
  const items = Array.isArray(candidate) ? candidate : [candidate];
  return items
    .filter(Boolean)
    .map((item) =>
      Object.fromEntries(
        Object.entries(item as Record<string, unknown>).map(([key, value]) => [key, String(value)])
      )
    );
}

function normalizeRecords(
  records: Array<Record<string, string>>,
  mapping: FeedMapping
): NormalizedProduct[] {
  const productsMap = new Map<string, NormalizedProduct>();

  for (const record of records) {
    const sku = mapField(record, mapping.sku ?? ["sku"]);
    const title = mapField(record, mapping.title ?? ["title"]);
    const handleRaw = mapField(record, mapping.handle ?? ["handle"]) || title;
    const handle = slugify(handleRaw);
    if (!sku || !title || !handle) {
      continue;
    }
    const variantTitle = mapField(record, mapping.variant_title ?? ["variant_title"]) || "Default";
    const currencyCode = (mapField(record, mapping.currency ?? ["currency"]) || "usd").toLowerCase();
    const discontinuedRaw = mapField(record, mapping.discontinued ?? ["discontinued", "is_discontinued"]);
    const price = Math.round(Number(mapField(record, mapping.price ?? ["price"]) || "0") * 100);
    const stock = Math.max(
      0,
      Number.parseInt(mapField(record, mapping.stock ?? ["stock"]) || "0", 10)
    );
    const discontinued = ["1", "true", "yes", "y"].includes(discontinuedRaw.toLowerCase());

    const product =
      productsMap.get(handle) ??
      ({
        handle,
        title,
        description: mapField(record, mapping.description ?? ["description"]),
        category: mapField(record, mapping.category ?? ["category"]),
        images: splitImages(mapField(record, mapping.images ?? ["images"])),
        variants: []
      } satisfies NormalizedProduct);

    product.variants.push({
      sku,
      title: variantTitle,
      price,
      currencyCode,
      stock,
      discontinued
    });
    productsMap.set(handle, product);
  }

  return [...productsMap.values()];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}
