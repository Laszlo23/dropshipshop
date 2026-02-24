import { z } from "zod";

const StorefrontEnvSchema = z.object({
  NEXT_PUBLIC_MEDUSA_BACKEND_URL: z.string().url(),
  NEXT_PUBLIC_SITE_URL: z.string().url()
});

export function validateStorefrontEnv() {
  const parsed = StorefrontEnvSchema.safeParse(process.env);
  if (parsed.success || process.env.NODE_ENV !== "production") {
    return;
  }
  const details = parsed.error.issues.map((issue) => issue.path.join(".")).join(", ");
  throw new Error(`Invalid storefront env configuration: ${details}`);
}
