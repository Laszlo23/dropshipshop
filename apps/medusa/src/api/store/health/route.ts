import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { withDb } from "../../../lib/db.ts";

export async function GET(_req: MedusaRequest, res: MedusaResponse) {
  await withDb(async (db) => db.query("select 1"));
  return res.status(200).json({ ok: true, service: "medusa", ts: new Date().toISOString() });
}
