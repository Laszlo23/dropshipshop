import type {
  FeedImportResult,
  NormalizedProduct,
  StockPriceUpdate
} from "./types.ts";
import { logger } from "../../lib/logger.ts";

export async function upsertProducts(
  container: any,
  products: NormalizedProduct[]
): Promise<FeedImportResult> {
  const result: FeedImportResult = {
    created: 0,
    updated: 0,
    failed: 0,
    errors: []
  };

  const productService: any = container.resolve("product");
  const inventoryService: any = container.resolve("inventory_level");

  for (const product of products) {
    try {
      const existing = await productService.list({ handle: product.handle }, { take: 1 });
      if (!existing.length) {
        await productService.create({
          title: product.title,
          handle: product.handle,
          description: product.description,
          images: product.images.map((url) => ({ url })),
          variants: product.variants.map((variant) => ({
            title: variant.title,
            sku: variant.sku,
            prices: [{ amount: variant.price, currency_code: variant.currencyCode }]
          }))
        });
        result.created += 1;
      } else {
        const target = existing[0];
        await productService.update(target.id, {
          title: product.title,
          description: product.description,
          images: product.images.map((url) => ({ url }))
        });
        result.updated += 1;
      }

      for (const variant of product.variants) {
        await inventoryService.upsert({
          sku: variant.sku,
          stocked_quantity: variant.stock
        });
      }
    } catch (error) {
      result.failed += 1;
      result.errors.push(`${product.handle}: ${error instanceof Error ? error.message : String(error)}`);
      logger.error("feed product upsert failed", {
        handle: product.handle,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  return result;
}

export async function applyStockPriceUpdates(
  container: any,
  updates: StockPriceUpdate[]
): Promise<{ updated: number; failed: number }> {
  const productVariantService: any = container.resolve("product_variant");
  const inventoryService: any = container.resolve("inventory_level");

  let updated = 0;
  let failed = 0;

  for (const update of updates) {
    try {
      const variants = await productVariantService.list({ sku: update.sku }, { take: 1 });
      if (!variants.length) {
        continue;
      }
      const variant = variants[0];
      await productVariantService.update(variant.id, {
        prices: [{ amount: update.price, currency_code: update.currencyCode }]
      });
      await inventoryService.upsert({
        sku: update.sku,
        stocked_quantity: update.stock
      });
      updated += 1;
    } catch (error) {
      failed += 1;
      logger.warn("stock/price update failed", {
        sku: update.sku,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }

  return { updated, failed };
}
