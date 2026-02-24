import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import Stripe from "stripe";
import { stripe } from "../../../lib/stripe.ts";
import { logger } from "../../../lib/logger.ts";
import {
  hasProcessedWebhookEvent,
  recordWebhookEvent
} from "../../../lib/webhook-idempotency.ts";

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const signature = req.headers["stripe-signature"] as string | undefined;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    return res.status(400).json({ message: "Missing Stripe webhook configuration" });
  }

  try {
    const payload = (req as any).rawBody ?? JSON.stringify(req.body);
    const event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);

    if (await hasProcessedWebhookEvent(event.id)) {
      return res.status(200).json({ received: true, idempotent: true });
    }
    await recordWebhookEvent({
      id: event.id,
      provider: "stripe",
      eventType: event.type,
      payload: event
    });

    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const cartId = session.metadata?.medusa_cart_id;
      if (cartId) {
        const cartService: any = req.scope.resolve("cart");
        const orderService: any = req.scope.resolve("order");
        const cart = await cartService.retrieve(cartId, { relations: ["items"] });
        const expectedTotal = Number(session.metadata?.total ?? cart.total ?? 0);
        const paidAmount = Number(session.amount_total ?? 0);
        const currencyFromStripe = String(session.currency ?? "").toLowerCase();
        const currencyFromCart = String(cart.currency_code ?? "").toLowerCase();

        if (paidAmount !== expectedTotal || currencyFromStripe !== currencyFromCart) {
          logger.error("stripe webhook validation failed", {
            event_id: event.id,
            cart_id: cartId,
            expected_total: expectedTotal,
            paid_amount: paidAmount,
            expected_currency: currencyFromCart,
            paid_currency: currencyFromStripe
          });
          return res.status(400).json({ message: "Invalid payment totals/currency" });
        }

        const order = await orderService.createFromCart(cart);
        await orderService.update(order.id, {
          payment_status: "captured",
          metadata: {
            stripe_session_id: session.id,
            customer_email: session.customer_details?.email ?? session.customer_email,
            shipping: session.shipping_details ?? {},
            items: cart.items?.map((item: any) => ({
              id: item.id,
              title: item.title,
              quantity: item.quantity,
              unit_price: item.unit_price
            })),
            total: session.amount_total
          }
        });

        const eventBusService: any = req.scope.resolve("event_bus");
        await eventBusService.emit("order.paid", {
          id: order.id,
          email: session.customer_details?.email ?? session.customer_email
        });
      }
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    logger.error("Stripe webhook failed", {
      error: error instanceof Error ? error.message : String(error)
    });
    return res.status(400).json({ message: "Webhook error" });
  }
}
