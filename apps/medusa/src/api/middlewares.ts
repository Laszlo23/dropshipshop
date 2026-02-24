import type { MiddlewareRoute } from "@medusajs/framework/http";
import express from "express";

export const middlewares: MiddlewareRoute[] = [
  {
    matcher: "/webhooks/stripe",
    method: "POST",
    middlewares: [
      express.raw({
        type: "application/json"
      })
    ]
  }
];
