# Viremont

Production-grade fintech SaaS foundation built with Next.js 14 App Router, TypeScript, Prisma, NextAuth credentials auth, and server-side Alpha Vantage market data.

## Included

- Email/password authentication with protected routes
- User-scoped personal finance tracking
- Investment tracking with live market pricing and cached quotes
- Free vs Pro subscription gating
- Stripe Checkout, customer portal, and webhook-based subscription syncing
- Dark premium dashboard UI with navy and gold styling
- Modular separation across auth, finance, investments, billing, and shared services

## Run locally

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables from `.env.example`.
   Stripe requires:
   - `STRIPE_SECRET_KEY`
   - `STRIPE_PRO_PRICE_ID`
   - `STRIPE_STUDENT_PRICE_ID`
   - `STRIPE_WEBHOOK_SECRET`

3. Generate the Prisma client and push the schema:

```bash
npm run prisma:generate
npm run prisma:push
```

4. Start development:

```bash
npm run dev
```

## Architecture

- `app/api/*`: secure route handlers for auth, finance, investments, billing, and market quotes
- `lib/auth.ts`: credentials auth, JWT session callbacks, and tier propagation
- `lib/market-data.ts`: server-only Alpha Vantage integration with database-backed cache
- `lib/billing.ts`: Stripe customer provisioning and subscription state syncing
- `lib/stripe.ts`: Stripe client setup and billing environment helpers
- `lib/portfolio.ts`: canonical current value, profit/loss, and percentage change calculations
- `prisma/schema.prisma`: user, transaction, investment, session, and quote cache models

## Stripe setup

1. Create a recurring product and price in Stripe Billing.
2. Put that recurring price ID into `STRIPE_PRO_PRICE_ID`.
3. Point a webhook endpoint at `/api/stripe/webhook`.
4. Subscribe to:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
5. Use the Stripe CLI locally:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Next production steps

- Move from SQLite to PostgreSQL for deployed environments
- Add auditing, background quote refresh, and async job handling
- Extend the user model into organizations, memberships, and team workspaces for business accounts
