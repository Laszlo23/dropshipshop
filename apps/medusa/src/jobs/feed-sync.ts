import { spawn } from "node:child_process";
import { logger } from "../lib/logger.ts";

export default async function feedSyncJob() {
  const source = process.env.SUPPLIER_FEED_SOURCE;
  const format = process.env.SUPPLIER_FEED_FORMAT ?? "csv";
  const mapping = process.env.SUPPLIER_FEED_MAPPING ?? "./config/feed-mapping.json";

  if (!source) {
    logger.warn("Skipping feed sync: SUPPLIER_FEED_SOURCE is missing");
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const child = spawn(
      "pnpm",
      ["feed:sync", `--source=${source}`, `--format=${format}`, `--mapping=${mapping}`],
      {
        cwd: process.cwd(),
        stdio: "inherit",
        shell: true
      }
    );
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`feed:sync exited with code ${code}`));
      }
    });
  });
}

export const config = {
  name: "supplier-stock-price-sync",
  schedule: "0 * * * *"
};
