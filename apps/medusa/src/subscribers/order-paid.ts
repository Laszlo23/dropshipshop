import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework";
import { enqueueOrderForwarding, sendOrderPaidEmail } from "../workflows/order-paid.ts";
import { logger } from "../lib/logger.ts";
import { processPendingForwardingTasks } from "../integrations/forwarding/service.ts";

export default async function handleOrderPaid({
  event,
  container
}: SubscriberArgs<{ id: string; email?: string }>) {
  try {
    const orderService: any = container.resolve("order");
    const order = await orderService.retrieve(event.data.id, {
      relations: ["items", "shipping_address"]
    });

    await enqueueOrderForwarding({
      id: order.id,
      email: event.data.email,
      shipping: order.shipping_address ?? {},
      currency_code: order.currency_code,
      total: order.total ?? 0,
      items:
        order.items?.map((item: any) => ({
          sku: item.variant?.sku ?? item.sku ?? item.id,
          title: item.title,
          quantity: item.quantity,
          unit_price: item.unit_price
        })) ?? []
    });

    await sendOrderPaidEmail({
      id: event.data.id,
      email: event.data.email
    });
    await processPendingForwardingTasks(1);
  } catch (error) {
    logger.error("order paid subscriber failed", {
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

export const config: SubscriberConfig = {
  event: "order.paid"
};
