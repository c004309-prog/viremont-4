import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSubscriptionStatus } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { formatTierLabel, hasPremiumAccess, isStudentTier } from "@/lib/tiers";
import { isStripeBillingConfigured, isStripeStudentPricingConfigured, isStripeWebhookConfigured } from "@/lib/stripe";

type BillingPageProps = {
  searchParams?: {
    checkout?: string;
    student?: string;
  };
};

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const session = await requireSession();
  const hasPremium = hasPremiumAccess(session.user.tier);
  const isStudent = isStudentTier(session.user.tier);
  const billingConfigured = isStripeBillingConfigured();
  const studentPricingConfigured = isStripeStudentPricingConfigured();
  const webhookConfigured = isStripeWebhookConfigured();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      stripeCustomerId: true,
      subscriptionStatus: true,
      subscriptionCurrentPeriodEnd: true,
      subscriptionCancelAtPeriodEnd: true,
      studentVerified: true
    }
  });
  const checkoutState = searchParams?.checkout;
  const studentState = searchParams?.student;
  const showPortal = Boolean(user?.stripeCustomerId);
  const checkoutLabel = user?.studentVerified ? "Continue to secure Student checkout" : "Continue to secure Pro checkout";
  const activePlanTitle = isStudent ? "Student tier" : "Pro tier";

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.82fr]">
        <Card className="space-y-5 border-gold/20 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_50%,rgba(255,255,255,0.02)_100%)]">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Billing</p>
            <h2 className="text-4xl font-semibold text-white">A paid tier needs to feel materially better, not just locked behind a button.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">Free keeps the ledger useful. Pro should unlock live market intelligence, richer reporting, exports, and the beginning of a professional-grade analytics surface.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Current tier</p>
              <p className="mt-3 text-3xl font-semibold text-white">{formatTierLabel(session.user.tier)}</p>
              <p className="mt-2 text-sm text-slate-400">{hasPremium ? "Full market layer is active." : "Upgrade required for live holdings and premium analytics."}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Billing state</p>
              <p className="mt-3 text-3xl font-semibold text-white">{formatSubscriptionStatus(user?.subscriptionStatus)}</p>
              <p className="mt-2 text-sm text-slate-400">
                {user?.subscriptionCurrentPeriodEnd
                  ? `Current period ends ${user.subscriptionCurrentPeriodEnd.toLocaleDateString()}.`
                  : "No active Stripe subscription has been synced yet."}
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <Badge>{hasPremium ? "Active plan" : "Upgrade path"}</Badge>
            <h2 className="mt-4 text-3xl font-semibold text-white">{activePlanTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Viremont keeps its own billing page, but card entry happens on Stripe Checkout. Stripe webhooks then sync your database so the app knows who has paid for Pro at £15 or Student at £5.99.
            </p>
          </div>
          {studentState === "eligible" ? (
            <div className="rounded-[20px] border border-gold/25 bg-gold/10 p-4 text-sm leading-7 text-amber-50">
              Student status confirmed. You can now start the Student plan at £5.99 per month from this page.
            </div>
          ) : null}
          {checkoutState === "success" ? (
            <div className="rounded-[20px] border border-emerald-400/25 bg-emerald-400/10 p-4 text-sm leading-7 text-emerald-100">
              Checkout completed. If your status has not changed yet, make sure Stripe webhooks are forwarding to this app.
            </div>
          ) : null}
          {checkoutState === "cancelled" ? (
            <div className="rounded-[20px] border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-7 text-amber-100">
              Checkout was cancelled. Your account remains on the free tier until Stripe confirms a subscription.
            </div>
          ) : null}
          {!billingConfigured ? (
            <div className="rounded-[20px] border border-rose-400/25 bg-rose-400/10 p-4 text-sm leading-7 text-rose-100">
              Add `STRIPE_SECRET_KEY` and `STRIPE_PRO_PRICE_ID` to start checkout. Add `STRIPE_WEBHOOK_SECRET` as well so paid status syncs back into Viremont.
            </div>
          ) : null}
          {user?.studentVerified && !studentPricingConfigured ? (
            <div className="rounded-[20px] border border-rose-400/25 bg-rose-400/10 p-4 text-sm leading-7 text-rose-100">
              Student pricing is not configured yet. Add `STRIPE_STUDENT_PRICE_ID` so verified students can check out at £5.99.
            </div>
          ) : null}
          {!webhookConfigured ? (
            <div className="rounded-[20px] border border-amber-400/25 bg-amber-400/10 p-4 text-sm leading-7 text-amber-100">
              Webhooks are not configured yet. Checkout can open, but the app will not reliably recognize paid subscribers until `STRIPE_WEBHOOK_SECRET` is set and Stripe is forwarding events to `/api/stripe/webhook`.
            </div>
          ) : null}
          {showPortal ? (
            <form action="/api/billing/portal" method="post">
              <Button type="submit" className="w-full" disabled={!billingConfigured}>
                Manage subscription
              </Button>
            </form>
          ) : (
            <form action="/api/billing/checkout" method="post">
              <Button
                type="submit"
                className="w-full"
                disabled={!billingConfigured || (Boolean(user?.studentVerified) && !studentPricingConfigured)}
              >
                {checkoutLabel}
              </Button>
            </form>
          )}
          <p className="text-xs uppercase tracking-[0.22em] text-slate-500">
            {user?.subscriptionCancelAtPeriodEnd
              ? "Cancellation is scheduled at period end."
              : isStudent
                ? "Student status is stored separately so discounted billing can be extended later."
                : "Subscriptions stay synced from Stripe events."}
          </p>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <Card className="space-y-4">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Free</p>
          <h2 className="text-2xl font-semibold text-white">Finance control</h2>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Transaction CRUD with user-scoped storage and category support.</p>
            <p>Balance calculation, dashboard access, and recent-data analytics.</p>
            <p>Authentication, protected routes, and core finance workflows with no paywall.</p>
          </div>
        </Card>

        <Card className="space-y-4 border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.12),rgba(255,255,255,0.03))]">
          <p className="text-xs uppercase tracking-[0.24em] text-gold">Pro</p>
          <h2 className="text-2xl font-semibold text-white">Capital intelligence</h2>
          <p className="text-3xl font-semibold text-white">£15<span className="text-base text-slate-400">/month</span></p>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Advanced analytics, full trend reports, insights, and unlimited transaction history.</p>
            <p>Investment tracker with live Alpha Vantage pricing, portfolio performance, and P/L.</p>
            <p>Server-side CSV and PDF export workflows as the base for premium reporting.</p>
          </div>
        </Card>

        <Card className="space-y-4 border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))]">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-300">Student</p>
          <h2 className="text-2xl font-semibold text-white">Discount-ready premium access</h2>
          <p className="text-3xl font-semibold text-white">£5.99<span className="text-base text-slate-400">/month</span></p>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Triggered only after signup confirmation when a school email is detected.</p>
            <p>Uses the same premium product surface as Pro, but routes verified students into the discounted Stripe price.</p>
            <p>Student status is suggestive and user-confirmed, not automatically verified or auto-paid.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
