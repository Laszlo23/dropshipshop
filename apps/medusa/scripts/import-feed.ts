import "dotenv/config";
import path from "node:path";
import { z } from "zod";
import { loadFeedMapping } from "../src/integrations/feed/mapping.ts";
import { loadFeedSource, parseFeedByFormat } from "../src/integrations/feed/loader.ts";
import type { NormalizedProduct } from "../src/integrations/feed/types.ts";
import { completeFeedRun, createFeedRun } from "../src/lib/ops-run-log.ts";
import { createProduct, listProductsByHandle, updateProduct } from "./lib/admin-client.ts";

type Args = {
  source: string;
  format: "csv" | "xml";
  mapping: string;
};

function parseArgs(argv: string[]): Args {
  const sourceArg = argv.find((arg) => arg.startsWith("--source="));
  const formatArg = argv.find((arg) => arg.startsWith("--format="));
  const mappingArg = argv.find((arg) => arg.startsWith("--mapping="));

  const source = sourceArg?.split("=")[1] ?? "./data/sample-feed.csv";
  const format = (formatArg?.split("=")[1] ?? "csv") as "csv" | "xml";
  const mapping = mappingArg?.split("=")[1] ?? "./config/feed-mapping.json";

  return { source, format, mapping };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const runId = await createFeedRun({
    runType: "import",
    source: args.source,
    format: args.format
  });
  const mappingPath = path.resolve(process.cwd(), args.mapping);
  const sourcePath = args.source.startsWith("http")
    ? args.source
    : path.resolve(process.cwd(), args.source);

  const [mapping, raw] = await Promise.all([
    loadFeedMapping(mappingPath),
    loadFeedSource(sourcePath)
  ]);
  const products = parseFeedByFormat(raw, args.format, mapping);
  const { validProducts, validationErrors } = validateFeedProducts(products);

  const report = {
    created: 0,
    updated: 0,
    discontinued: 0,
    failed: 0,
    skipped: validationErrors.length,
    validationErrors
  };

  for (const product of validProducts) {
    try {
      const existing = await listProductsByHandle(product.handle);
      const payload = {
        title: product.title,
        handle: product.handle,
        description: product.description,
        status: "published",
        images: product.images.map((url) => ({ url })),
        options: [{ title: "Variant" }],
        variants: product.variants.map((variant) => ({
          title: variant.title,
          sku: variant.sku,
          options: [{ value: variant.title }],
          prices: [{ amount: variant.price, currency_code: variant.currencyCode }],
          inventory_quantity: variant.stock,
          manage_inventory: true
        }))
      };

      if (!existing.length) {
        await createProduct(payload);
        report.created += 1;
      } else {
        const isDiscontinued = product.variants.every((variant) => variant.discontinued);
        await updateProduct(existing[0].id, {
          ...payload,
          ...(isDiscontinued ? { status: "draft" } : {})
        });
        if (isDiscontinued) {
          report.discontinued += 1;
        }
        report.updated += 1;
      }
    } catch (error) {
      report.failed += 1;
      console.error(`Failed product ${product.handle}`, error);
    }
  }

  await completeFeedRun(
    runId,
    report.failed > 0 ? "failed" : "success",
    report,
    report.failed > 0 ? "One or more rows failed to import." : undefined
  );
  console.log("Feed import report:", report);
}

const VariantSchema = z.object({
  sku: z.string().min(1),
  title: z.string().min(1),
  price: z.number().int().nonnegative(),
  currencyCode: z.string().length(3),
  stock: z.number().int().nonnegative(),
  discontinued: z.boolean().optional()
});

const ProductSchema = z.object({
  handle: z.string().min(1),
  title: z.string().min(1),
  description: z.string().optional(),
  category: z.string().optional(),
  images: z.array(z.string()),
  variants: z.array(VariantSchema).min(1)
});

function validateFeedProducts(products: NormalizedProduct[]) {
  const validationErrors: string[] = [];
  const dedupe = new Set<string>();
  const validProducts: NormalizedProduct[] = [];

  for (const product of products) {
    const parsed = ProductSchema.safeParse(product);
    if (!parsed.success) {
      validationErrors.push(
        `Invalid product ${product.handle || product.title}: ${parsed.error.issues
          .map((issue) => issue.message)
          .join(", ")}`
      );
      continue;
    }

    const hasBadPrice = product.variants.some((variant) => variant.price <= 0);
    if (hasBadPrice) {
      validationErrors.push(`Product ${product.handle} has zero/negative price.`);
      continue;
    }

    const duplicateSku = product.variants.find((variant) => dedupe.has(variant.sku));
    if (duplicateSku) {
      validationErrors.push(`Duplicate SKU in feed: ${duplicateSku.sku}`);
      continue;
    }

    for (const variant of product.variants) {
      dedupe.add(variant.sku);
    }
    validProducts.push(product);
  }

  return { validProducts, validationErrors };
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
