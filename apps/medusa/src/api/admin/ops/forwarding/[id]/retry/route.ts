import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { retryForwardingTask } from "../../../../../../integrations/forwarding/service.ts";

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const id = req.params.id;
  if (!id) {
    return res.status(400).json({ message: "Missing forwarding task id" });
  }

  await retryForwardingTask(id);
  return res.status(200).json({ ok: true });
}
