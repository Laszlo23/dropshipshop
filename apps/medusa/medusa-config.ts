import { defineConfig } from "@medusajs/framework/utils";
import { validateEnv } from "./src/lib/env.ts";

validateEnv();

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:9000";
const storefrontUrl = process.env.STOREFRONT_URL ?? "http://localhost:3000";

export default defineConfig({
  projectConfig: {
    databaseUrl:
      process.env.DATABASE_URL ?? "postgres://medusa:medusa@localhost:5432/medusa",
    http: {
      storeCors: storefrontUrl,
      adminCors: storefrontUrl,
      authCors: storefrontUrl,
      jwtSecret: process.env.JWT_SECRET ?? "supersecret",
      cookieSecret: process.env.COOKIE_SECRET ?? "supersecret"
    }
  },
  plugins: [
    {
      resolve: "@medusajs/payment-stripe",
      options: {
        apiKey: process.env.STRIPE_SECRET_KEY,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
        capture: true
      }
    }
  ],
  featureFlags: {},
  admin: {
    backendUrl
  }
});
