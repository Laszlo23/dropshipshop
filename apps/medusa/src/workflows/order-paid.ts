import { logger } from "../lib/logger.ts";
import { enqueueForwardingTask } from "../integrations/forwarding/service.ts";

type OrderPaidInput = {
  id: string;
  email?: string;
  shipping?: Record<string, unknown>;
  currency_code?: string;
  total?: number;
  items?: Array<{
    sku: string;
    title: string;
    quantity: number;
    unit_price: number;
  }>;
};

export async function sendOrderPaidEmail(input: OrderPaidInput) {
  // Replace this with your transactional email provider integration.
  logger.info("order paid email trigger", {
    order_id: input.id,
    email: input.email
  });
}

export async function enqueueOrderForwarding(input: OrderPaidInput) {
  if (!input.items?.length) {
    logger.warn("skip forwarding enqueue: missing line items", { order_id: input.id });
    return;
  }

  await enqueueForwardingTask(input.id, {
    order_id: input.id,
    email: input.email,
    shipping: input.shipping ?? {},
    currency_code: input.currency_code ?? "usd",
    total: input.total ?? 0,
    items: input.items
  });
}
