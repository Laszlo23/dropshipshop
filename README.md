# DropshipShop MVP

MVP erotic dropshipping shop built with:

- `apps/storefront`: Next.js App Router + TypeScript + Tailwind + shadcn/ui-style components
- `apps/medusa`: Medusa + Postgres + Stripe checkout/webhooks + feed import/sync scripts

## Monorepo structure

- `apps/storefront` - customer storefront
- `apps/medusa` - commerce backend and integrations
- `docker-compose.yml` - local Postgres

## Prerequisites

- Node.js 20+
- pnpm 10+
- Docker Desktop
- Stripe account + Stripe CLI

## Environment setup

1. Copy root env:
   - `.env.example` -> `.env`
2. Copy app env files:
   - `apps/storefront/.env.example` -> `apps/storefront/.env.local`
   - `apps/medusa/.env.example` -> `apps/medusa/.env`
3. Set Stripe keys in `apps/medusa/.env`:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
4. Set storefront Medusa publishable key in `apps/storefront/.env.local`:
   - `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY`
   - Use `pnpm seed` output (or create key in Medusa admin).

## Install and run

```bash
pnpm install
pnpm db:up
pnpm dev
```

- Storefront: `http://localhost:3000`
- Medusa: `http://localhost:9000`

If port `3000` is in use locally, run storefront on another port:

```bash
pnpm --filter @apps/storefront exec next dev -p 3001
```

## Stripe webhook forwarding (local)

```bash
stripe listen --forward-to localhost:9000/webhooks/stripe
```

Copy the emitted `whsec_...` secret to `STRIPE_WEBHOOK_SECRET`.

## Seed sample catalog

Requires `MEDUSA_ADMIN_API_KEY` configured.

```bash
pnpm seed
```

Creates:
- categories (`vibrators`, `lingerie`, `wellness`)
- one sample product with variants
- one sample region
- store defaults (`default_region_id`, `default_sales_channel_id`) when missing
- a publishable API key titled `VelvetBox Storefront` when missing

## Supplier feed import

Mapping file:
- `apps/medusa/config/feed-mapping.json`

Sample feeds:
- `apps/medusa/data/sample-feed.csv`
- `apps/medusa/data/sample-feed.xml`

Run full imports:

```bash
pnpm feed:import:csv
pnpm feed:import:xml
```

## Scheduled stock/price sync

Manual run:

```bash
pnpm feed:sync
```

Cron config is in:
- `apps/medusa/src/jobs/feed-sync.ts`

Set:
- `SUPPLIER_FEED_SOURCE`
- `SUPPLIER_FEED_FORMAT` (`csv` or `xml`)
- `SUPPLIER_FEED_MAPPING`

## Wholesaler forwarding (CSV + SFTP)

Paid orders are enqueued into a persistent forwarding queue and processed by cron job
`apps/medusa/src/jobs/forwarding-sync.ts`.

Configure in `apps/medusa/.env`:

- `SUPPLIER_SFTP_HOST`
- `SUPPLIER_SFTP_PORT`
- `SUPPLIER_SFTP_USERNAME`
- `SUPPLIER_SFTP_PRIVATE_KEY_PATH` (preferred) or `SUPPLIER_SFTP_PASSWORD`
- `SUPPLIER_SFTP_REMOTE_DIR`

Retry behavior:
- tasks retry with backoff up to 5 attempts
- failed tasks are visible in ops dashboard and can be retried manually

Dev fallback:
- if SFTP credentials are missing, CSV files are written to
  `apps/medusa/.forwarding-outbox` to keep local flow testable.

## Ops dashboard

Route:
- `/admin/ops` (storefront app)

Shows:
- forwarding queue status and retry action
- feed import/sync runs and error summaries

Requirements:
- set server-side `MEDUSA_ADMIN_API_KEY` in `apps/storefront/.env.local`

## Key storefront routes

- `/`
- `/c/[handle]`
- `/p/[handle]`
- `/cart`
- `/checkout`
- `/success`
- `/legal`
- `/age-gate`

## Notes

- Age gate blocks browsing until accepted (cookie + localStorage).
- Checkout redirects to Stripe Checkout Session from Medusa custom store route.
- Stripe webhook persists payment metadata and emits `order.paid` event.
- Stripe webhook idempotency is persisted in database table `webhook_events`.
- Feed import/sync run states are persisted in table `feed_runs`.
- Order forwarding queue states are persisted in table `supplier_forwarding_tasks`.
- Logging is JSON-structured in backend custom code for production-sane diagnostics.
- Storefront mock mode is disabled by default. Enable only for UI demos with:
  - `NEXT_PUBLIC_MOCK_STOREFRONT=true`

## Production readiness

- CI pipeline: `.github/workflows/ci.yml` (lint + typecheck)
- Go-live runbook: `docs/go-live-runbook.md`

## Flow verification checklist

1. Clear browser local storage for `dropshipshop_cart_id`.
2. Open a product page and click `Add to cart`.
3. Confirm cart badge count increments and cart drawer lists the item.
4. Refresh and confirm cart persists.
5. Open `/cart`, update quantity, and remove item.
6. Open `/checkout` and verify Stripe checkout session is created.
