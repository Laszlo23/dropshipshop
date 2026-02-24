# VelvetBox Go-Live Runbook

## Required secrets checklist

- `apps/medusa/.env`
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `COOKIE_SECRET`
  - `STRIPE_SECRET_KEY`
  - `STRIPE_WEBHOOK_SECRET`
  - `MEDUSA_ADMIN_API_KEY`
  - `SUPPLIER_SFTP_HOST`
  - `SUPPLIER_SFTP_PORT`
  - `SUPPLIER_SFTP_USERNAME`
  - `SUPPLIER_SFTP_PRIVATE_KEY_PATH` (preferred) or `SUPPLIER_SFTP_PASSWORD`
  - `SUPPLIER_SFTP_REMOTE_DIR`
- `apps/storefront/.env.local`
  - `NEXT_PUBLIC_MEDUSA_BACKEND_URL`
  - `NEXT_PUBLIC_SITE_URL`
  - `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
  - `MEDUSA_ADMIN_API_KEY` (server-side ops page only)

## Pre-launch checks

1. `pnpm install`
2. `pnpm db:up`
3. `pnpm typecheck && pnpm lint`
4. Start services and verify:
   - Storefront home/category/product/cart/checkout/success
   - Stripe webhook receives and creates order
   - `order.paid` creates forwarding task
   - forwarding job uploads CSV to SFTP (or local outbox in dev)
   - `/admin/ops` dashboard shows forwarding + feed run status

## Monitoring and alerting hooks

- Monitor Medusa logs for:
  - `"Stripe webhook failed"`
  - `"stripe webhook validation failed"`
  - `"forwarding sync job failed"`
  - `"forwarding run complete"` with `failed > 0`
- Monitor feed run table (`feed_runs`) for `status = failed`.
- Monitor forwarding queue table (`supplier_forwarding_tasks`) for `status in ('failed', 'retry_scheduled')`.

## Backup and restore

- Backup Postgres daily snapshots.
- Keep 14+ days retention minimum.
- Test restore monthly in staging by restoring the latest snapshot and validating:
  - catalog data
  - orders
  - forwarding task history
  - webhook idempotency event records

## Deployment checklist

1. Point domain DNS and SSL.
2. Set production env variables and restart services.
3. Run a live Stripe test payment and confirm webhook/order flow.
4. Confirm one paid test order reaches supplier SFTP destination.
5. Verify `/admin/ops` can retry failed forwarding task manually.
6. Disable mock storefront mode in production (`NEXT_PUBLIC_MOCK_STOREFRONT=false`).
