import { Pool } from "pg";
import { logger } from "./logger.ts";

const connectionString =
  process.env.DATABASE_URL ?? "postgres://medusa:medusa@localhost:5432/medusa";

const pool = new Pool({ connectionString });

let initialized = false;

export async function ensureOpsTables() {
  if (initialized) {
    return;
  }

  await pool.query(`
    create table if not exists webhook_events (
      id text primary key,
      provider text not null,
      event_type text not null,
      payload jsonb not null,
      created_at timestamptz not null default now()
    );
  `);

  await pool.query(`
    create table if not exists supplier_forwarding_tasks (
      id text primary key,
      order_id text not null,
      status text not null,
      attempt_count integer not null default 0,
      last_error text,
      supplier_ref text,
      export_path text,
      payload jsonb not null,
      next_retry_at timestamptz,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);

  await pool.query(`
    create table if not exists feed_runs (
      id text primary key,
      run_type text not null,
      status text not null,
      source text,
      format text,
      summary jsonb,
      error text,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    );
  `);

  initialized = true;
  logger.info("ops tables ready");
}

export async function withDb<T>(fn: (pool: Pool) => Promise<T>) {
  await ensureOpsTables();
  return fn(pool);
}

export { pool };
