import crypto from "node:crypto";
import { withDb } from "./db.ts";

export async function createFeedRun(params: {
  runType: "import" | "sync";
  source?: string;
  format?: string;
}) {
  return withDb(async (db) => {
    const id = `feed_${crypto.randomUUID().replaceAll("-", "")}`;
    await db.query(
      `insert into feed_runs (id, run_type, status, source, format)
       values ($1, $2, 'running', $3, $4)`,
      [id, params.runType, params.source ?? null, params.format ?? null]
    );
    return id;
  });
}

export async function completeFeedRun(
  id: string,
  status: "success" | "failed",
  summary: Record<string, unknown>,
  error?: string
) {
  return withDb(async (db) => {
    await db.query(
      `update feed_runs
       set status = $2,
           summary = $3::jsonb,
           error = $4,
           updated_at = now()
       where id = $1`,
      [id, status, JSON.stringify(summary), error ?? null]
    );
  });
}

export async function listFeedRuns(limit = 100) {
  return withDb(async (db) => {
    const result = await db.query(
      "select * from feed_runs order by created_at desc limit $1",
      [limit]
    );
    return result.rows;
  });
}
