import "dotenv/config";
import path from "node:path";
import { loadFeedMapping } from "../src/integrations/feed/mapping.ts";
import {
  loadFeedSource,
  parseFeedByFormat,
  toStockPriceUpdates
} from "../src/integrations/feed/loader.ts";
import { completeFeedRun, createFeedRun } from "../src/lib/ops-run-log.ts";
import { listVariantsBySku, updateVariant } from "./lib/admin-client.ts";

function parseArgs(argv: string[]) {
  const sourceArg = argv.find((arg) => arg.startsWith("--source="));
  const formatArg = argv.find((arg) => arg.startsWith("--format="));
  const mappingArg = argv.find((arg) => arg.startsWith("--mapping="));
  return {
    source: sourceArg?.split("=")[1] ?? "./data/sample-feed.csv",
    format: (formatArg?.split("=")[1] ?? "csv") as "csv" | "xml",
    mapping: mappingArg?.split("=")[1] ?? "./config/feed-mapping.json"
  };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const runId = await createFeedRun({
    runType: "sync",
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
  const updates = toStockPriceUpdates(products);

  let updated = 0;
  let failed = 0;
  let missingSku = 0;

  for (const update of updates) {
    try {
      const variants = await listVariantsBySku(update.sku);
      if (!variants.length) {
        missingSku += 1;
        continue;
      }
      await updateVariant(variants[0].id, {
        prices: [{ amount: update.price, currency_code: update.currencyCode }],
        inventory_quantity: update.stock
      });
      updated += 1;
    } catch (error) {
      failed += 1;
      console.error(`Sync failed for sku ${update.sku}`, error);
    }
  }

  const report = { updated, failed, missingSku };
  await completeFeedRun(
    runId,
    failed > 0 ? "failed" : "success",
    report,
    failed > 0 ? "One or more SKU updates failed." : undefined
  );
  console.log("Stock/price sync report", report);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
