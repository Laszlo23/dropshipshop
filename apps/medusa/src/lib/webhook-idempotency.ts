import { withDb } from "./db.ts";

export async function hasProcessedWebhookEvent(eventId: string) {
  return withDb(async (db) => {
    const result = await db.query("select id from webhook_events where id = $1", [eventId]);
    return Boolean(result.rows[0]);
  });
}

export async function recordWebhookEvent(params: {
  id: string;
  provider: string;
  eventType: string;
  payload: unknown;
}) {
  return withDb(async (db) => {
    await db.query(
      `insert into webhook_events (id, provider, event_type, payload)
       values ($1, $2, $3, $4::jsonb)
       on conflict (id) do nothing`,
      [params.id, params.provider, params.eventType, JSON.stringify(params.payload)]
    );
  });
}
