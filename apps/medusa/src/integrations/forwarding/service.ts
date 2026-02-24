import crypto from "node:crypto";
import { withDb } from "../../lib/db.ts";
import { logger } from "../../lib/logger.ts";
import { buildWholesalerCsv } from "./csv-exporter.ts";
import { uploadOrderCsv } from "./sftp-uploader.ts";
import type { ForwardingPayload, ForwardingTask, ForwardingTaskStatus } from "./types.ts";

function taskId() {
  return `fwd_${crypto.randomUUID().replaceAll("-", "")}`;
}

function nextRetryAt(attempt: number) {
  const minutes = Math.min(5 * Math.max(attempt, 1), 60);
  return new Date(Date.now() + minutes * 60_000).toISOString();
}

function normalizeTask(row: any): ForwardingTask {
  return {
    id: row.id,
    order_id: row.order_id,
    status: row.status,
    attempt_count: row.attempt_count,
    last_error: row.last_error ?? undefined,
    supplier_ref: row.supplier_ref ?? undefined,
    export_path: row.export_path ?? undefined,
    payload: row.payload,
    next_retry_at: row.next_retry_at ?? undefined,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

export async function enqueueForwardingTask(orderId: string, payload: ForwardingPayload) {
  return withDb(async (db) => {
    const existing = await db.query(
      `select * from supplier_forwarding_tasks where order_id = $1 and status in ('pending','processing','retry_scheduled','forwarded') order by created_at desc limit 1`,
      [orderId]
    );
    if (existing.rows[0]) {
      return normalizeTask(existing.rows[0]);
    }

    const id = taskId();
    const inserted = await db.query(
      `insert into supplier_forwarding_tasks (id, order_id, status, payload) values ($1, $2, 'pending', $3::jsonb) returning *`,
      [id, orderId, JSON.stringify(payload)]
    );
    return normalizeTask(inserted.rows[0]);
  });
}

export async function listForwardingTasks(limit = 100) {
  return withDb(async (db) => {
    const rows = await db.query(
      "select * from supplier_forwarding_tasks order by created_at desc limit $1",
      [limit]
    );
    return rows.rows.map(normalizeTask);
  });
}

export async function setForwardingTaskStatus(
  id: string,
  status: ForwardingTaskStatus,
  lastError?: string
) {
  return withDb(async (db) => {
    await db.query(
      `update supplier_forwarding_tasks
       set status = $2,
           last_error = $3,
           updated_at = now(),
           next_retry_at = case when $2 = 'retry_scheduled' then $4::timestamptz else null end
       where id = $1`,
      [id, status, lastError ?? null, nextRetryAt(1)]
    );
  });
}

export async function retryForwardingTask(id: string) {
  return withDb(async (db) => {
    await db.query(
      `update supplier_forwarding_tasks
       set status = 'pending', next_retry_at = null, last_error = null, updated_at = now()
       where id = $1`,
      [id]
    );
  });
}

export async function processPendingForwardingTasks(maxBatch = 25) {
  return withDb(async (db) => {
    const selected = await db.query(
      `select * from supplier_forwarding_tasks
       where status in ('pending', 'retry_scheduled')
       and (next_retry_at is null or next_retry_at <= now())
       order by created_at asc
       limit $1`,
      [maxBatch]
    );

    let forwarded = 0;
    let failed = 0;

    for (const row of selected.rows) {
      const task = normalizeTask(row);
      try {
        await db.query(
          "update supplier_forwarding_tasks set status = 'processing', updated_at = now() where id = $1",
          [task.id]
        );

        const csv = buildWholesalerCsv(task.payload);
        const upload = await uploadOrderCsv(task.order_id, csv);
        await db.query(
          `update supplier_forwarding_tasks
           set status = 'forwarded',
               supplier_ref = $2,
               export_path = $3,
               updated_at = now()
           where id = $1`,
          [task.id, upload.supplierRef, upload.remotePath]
        );
        forwarded += 1;
      } catch (error) {
        const attempts = task.attempt_count + 1;
        const errorMessage = error instanceof Error ? error.message : String(error);
        const nextStatus = attempts >= 5 ? "failed" : "retry_scheduled";
        await db.query(
          `update supplier_forwarding_tasks
           set status = $2,
               attempt_count = $3,
               last_error = $4,
               next_retry_at = $5::timestamptz,
               updated_at = now()
           where id = $1`,
          [
            task.id,
            nextStatus,
            attempts,
            errorMessage,
            nextStatus === "retry_scheduled" ? nextRetryAt(attempts) : null
          ]
        );
        failed += 1;
      }
    }

    logger.info("forwarding run complete", {
      processed: selected.rows.length,
      forwarded,
      failed
    });

    return { processed: selected.rows.length, forwarded, failed };
  });
}
