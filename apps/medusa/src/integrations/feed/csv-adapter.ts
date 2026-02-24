import { parse } from "csv-parse/sync";
import { mapField, splitImages } from "./mapping.ts";
import type { FeedMapping, NormalizedProduct } from "./types.ts";

export function parseCsvFeed(content: string, mapping: FeedMapping): NormalizedProduct[] {
  const records = parse(content, { columns: true, skip_empty_lines: true }) as Array<
    Record<string, string>
  >;
  return normalizeRecords(records, mapping);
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
    const priceRaw = mapField(record, mapping.price ?? ["price"]);
    const stockRaw = mapField(record, mapping.stock ?? ["stock"]);
    const currencyCode = (mapField(record, mapping.currency ?? ["currency"]) || "usd").toLowerCase();
    const discontinuedRaw = mapField(record, mapping.discontinued ?? ["discontinued", "is_discontinued"]);

    const price = Math.round(Number(priceRaw || "0") * 100);
    const stock = Math.max(0, Number.parseInt(stockRaw || "0", 10));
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
