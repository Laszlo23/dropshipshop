import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http";
import { z } from "zod";
import { stripe } from "../../../lib/stripe.ts";
import { logger } from "../../../lib/logger.ts";

const BodySchema = z.object({
  cart_id: z.string().min(1)
});

const QuerySchema = z.object({
  session_id: z.string().min(1)
});

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  try {
    const parsed = BodySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid request body" });
    }

    const cartService: any = req.scope.resolve("cart");
    const cart = await cartService.retrieve(parsed.data.cart_id, {
      relations: ["items", "shipping_address"]
    });

    if (!cart?.items?.length) {
      return res.status(400).json({ message: "Cart has no items" });
    }

    const siteUrl = process.env.STOREFRONT_URL ?? "http://localhost:3000";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart`,
      customer_email: cart.email,
      metadata: {
        medusa_cart_id: cart.id,
        customer_email: cart.email ?? "",
        shipping: JSON.stringify(cart.shipping_address ?? {}),
        total: String(cart.total ?? 0)
      },
      line_items: cart.items.map((item: any) => ({
        quantity: item.quantity,
        price_data: {
          currency: cart.currency_code ?? "usd",
          unit_amount: item.unit_price,
          product_data: {
            name: item.title,
            metadata: {
              item_id: item.id,
              variant_id: item.variant_id
            }
          }
        }
      }))
    });

    return res.status(200).json({ id: session.id, url: session.url });
  } catch (error) {
    logger.error("Failed to create checkout session", {
      error: error instanceof Error ? error.message : String(error)
    });
    return res.status(500).json({ message: "Failed to create Stripe session" });
  }
}

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const parsed = QuerySchema.safeParse(req.query ?? {});
  if (!parsed.success) {
    return res.status(400).json({ message: "Missing session_id query param" });
  }

  try {
    const session = await stripe.checkout.sessions.retrieve(parsed.data.session_id, {
      expand: ["payment_intent"]
    });
    return res.status(200).json({
      id: session.id,
      paid: session.payment_status === "paid",
      status: session.status,
      cart_id: session.metadata?.medusa_cart_id ?? null,
      amount_total: session.amount_total ?? 0,
      currency: session.currency ?? null
    });
  } catch (error) {
    logger.error("Failed to retrieve checkout session status", {
      error: error instanceof Error ? error.message : String(error)
    });
    return res.status(500).json({ message: "Failed to retrieve session status" });
  }
}
