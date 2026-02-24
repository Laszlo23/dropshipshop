import { z } from "zod";

const EnvSchema = z.object({
  NODE_ENV: z.string().optional(),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(1),
  COOKIE_SECRET: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().min(1),
  STRIPE_WEBHOOK_SECRET: z.string().min(1),
  STOREFRONT_URL: z.string().url().optional()
});

export function validateEnv() {
  const parsed = EnvSchema.safeParse(process.env);
  if (parsed.success) {
    return;
  }

  const details = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  if (process.env.NODE_ENV === "production") {
    throw new Error(`Invalid medusa env configuration: ${details}`);
  }
}
