import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import {
  listForwardingTasks,
  processPendingForwardingTasks
} from "../../../../integrations/forwarding/service.ts";

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const limit = Number(req.query.limit ?? "100");
  const status = String(req.query.status ?? "").trim();
  const orderQuery = String(req.query.order_id ?? "").trim().toLowerCase();
  let tasks = await listForwardingTasks(Number.isFinite(limit) ? limit : 100);
  if (status) {
    tasks = tasks.filter((task: { status: string }) => task.status === status);
  }
  if (orderQuery) {
    tasks = tasks.filter((task: { order_id: string }) =>
      task.order_id.toLowerCase().includes(orderQuery)
    );
  }
  return res.status(200).json({ tasks });
}

export async function POST(_req: MedusaRequest, res: MedusaResponse) {
  const result = await processPendingForwardingTasks();
  return res.status(200).json({ ok: true, result });
}
