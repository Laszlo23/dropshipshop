import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { listFeedRuns } from "../../../../lib/ops-run-log.ts";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const limit = Number(req.query.limit ?? "100");
  const runs = await listFeedRuns(Number.isFinite(limit) ? limit : 100);
  return res.status(200).json({ runs });
}
