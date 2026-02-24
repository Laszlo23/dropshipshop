import { readFile } from "node:fs/promises";
import { parseCsvFeed } from "./csv-adapter.ts";
import { parseXmlFeed } from "./xml-adapter.ts";
import type { FeedMapping, NormalizedProduct, StockPriceUpdate } from "./types.ts";

export async function loadFeedSource(source: string): Promise<string> {
  if (source.startsWith("http://") || source.startsWith("https://")) {
    const response = await fetch(source);
    if (!response.ok) {
      throw new Error(`Failed to fetch feed: ${response.status}`);
    }
    return response.text();
  }

  return readFile(source, "utf8");
}

export function parseFeedByFormat(
  content: string,
  format: "csv" | "xml",
  mapping: FeedMapping
): NormalizedProduct[] {
  if (format === "xml") {
    return parseXmlFeed(content, mapping);
  }
  return parseCsvFeed(content, mapping);
}

export function toStockPriceUpdates(products: NormalizedProduct[]): StockPriceUpdate[] {
  return products.flatMap((product) =>
    product.variants.map((variant) => ({
      sku: variant.sku,
      stock: variant.stock,
      price: variant.price,
      currencyCode: variant.currencyCode
    }))
  );
}
