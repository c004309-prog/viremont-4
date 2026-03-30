import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatSubscriptionStatus } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import {
  STUDENT_TRANSACTION_LIMIT,
  TIER_FEATURES,
  canAccessAdvancedAnalytics,
  canAccessInsightsEngine,
  formatTierLabel,
  isStudentTier
} from "@/lib/tiers";
import { isStripeBillingConfigured, isStripeStudentPricingConfigured, isStripeWebhookConfigured } from "@/lib/stripe";

type BillingPageProps = {
  searchParams?: {
    checkout?: string;
    student?: string;
  };
};

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const session = await requireSession();
  const canUseAdvancedAnalytics = canAccessAdvancedAnalytics(session.user.tier);
  const canUseInsights = canAccessInsightsEngine(session.user.tier);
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
  const checkoutLabel = user?.studentVerified ? "Continue to student checkout" : "Continue to pro checkout";
  const activePlanTitle = canUseInsights ? "Pro plan" : isStudent ? "Student plan" : "Free plan";

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
        <Card className="space-y-5 border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))]">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Billing command</p>
            <h2 className="text-4xl font-semibold leading-[0.98] text-white">Each plan now owns a different feature layer.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">
              Free covers the finance core. Student unlocks advanced analytics and the live portfolio module. Pro adds insights, exports, and unlimited history on top of the Student layer.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Current tier</p>
              <p className="mt-3 text-3xl font-semibold text-white">{formatTierLabel(session.user.tier)}</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                {canUseInsights
                  ? "Pro-level reporting, exports, and unlimited depth are active."
                  : canUseAdvancedAnalytics
                    ? "Student-level analytics and live portfolio access are active."
                    : "The account remains on the free finance core."}
              </p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Subscription state</p>
              <p className="mt-3 text-3xl font-semibold text-white">{formatSubscriptionStatus(user?.subscriptionStatus)}</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">
                {user?.subscriptionCurrentPeriodEnd
                  ? `Current period ends ${user.subscriptionCurrentPeriodEnd.toLocaleDateString()}.`
                  : "No active Stripe subscription has been synced to this account yet."}
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <Badge>{canUseAdvancedAnalytics ? "Manage billing" : "Upgrade flow"}</Badge>
            <h2 className="mt-4 text-3xl font-semibold text-white">{activePlanTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-slate-300">
              Viremont keeps the billing surface in-app while Stripe handles card entry and subscription state. Webhooks then update the stored tier so the app can enforce the plan-specific feature split.
            </p>
          </div>
          {studentState === "eligible" ? (
            <div className="rounded-lg border border-gold/20 bg-gold/10 p-4 text-sm leading-7 text-amber-50">
              Student status confirmed. The Student plan is now available at GBP 5.99 per month.
            </div>
          ) : null}
          {checkoutState === "success" ? (
            <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm leading-7 text-emerald-100">
              Checkout completed. If the tier has not updated yet, webhook delivery is the next thing to verify.
            </div>
          ) : null}
          {checkoutState === "cancelled" ? (
            <div className="rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-sm leading-7 text-amber-100">
              Checkout was cancelled. The account stays on its current tier until Stripe confirms a subscription.
            </div>
          ) : null}
          {!billingConfigured ? (
            <div className="rounded-lg border border-rose-400/20 bg-rose-400/10 p-4 text-sm leading-7 text-rose-100">
              Add `STRIPE_SECRET_KEY` and `STRIPE_PRO_PRICE_ID` to enable checkout. Add `STRIPE_WEBHOOK_SECRET` so paid access syncs back into the app.
            </div>
          ) : null}
          {user?.studentVerified && !studentPricingConfigured ? (
            <div className="rounded-lg border border-rose-400/20 bg-rose-400/10 p-4 text-sm leading-7 text-rose-100">
              Student pricing is not configured. Add `STRIPE_STUDENT_PRICE_ID` to route eligible accounts into the GBP 5.99 plan.
            </div>
          ) : null}
          {!webhookConfigured ? (
            <div className="rounded-lg border border-amber-400/20 bg-amber-400/10 p-4 text-sm leading-7 text-amber-100">
              Webhooks are not configured. Checkout may open, but reliable tier recognition depends on Stripe forwarding events to `/api/stripe/webhook`.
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
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">
            {user?.subscriptionCancelAtPeriodEnd
              ? "Cancellation is scheduled at period end."
              : isStudent
                ? "Student eligibility is stored separately from paid activation."
                : "Tier state is synced from Stripe events."}
          </p>
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <Card className="space-y-4">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Free</p>
          <h2 className="text-2xl font-semibold text-white">Finance core</h2>
          <p className="text-3xl font-semibold text-white">
            GBP 0<span className="ml-2 text-base text-slate-500">/month</span>
          </p>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            {TIER_FEATURES.free.map((feature) => (
              <p key={feature}>{feature}</p>
            ))}
          </div>
        </Card>

        <Card className="space-y-4 border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))]">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-300">Student</p>
          <h2 className="text-2xl font-semibold text-white">Advanced workbench</h2>
          <p className="text-3xl font-semibold text-white">
            GBP 5.99<span className="ml-2 text-base text-slate-500">/month</span>
          </p>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            {TIER_FEATURES.student.map((feature) => (
              <p key={feature}>{feature}</p>
            ))}
            <p>History capped at {STUDENT_TRANSACTION_LIMIT} transactions instead of unlimited review depth.</p>
          </div>
        </Card>

        <Card className="space-y-4 border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.08),rgba(10,13,19,0.98))]">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold">Pro</p>
          <h2 className="text-2xl font-semibold text-white">Intelligence layer</h2>
          <p className="text-3xl font-semibold text-white">
            GBP 15<span className="ml-2 text-base text-slate-500">/month</span>
          </p>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            {TIER_FEATURES.pro.map((feature) => (
              <p key={feature}>{feature}</p>
            ))}
            <p>Includes everything in the Student layer plus the Pro-only intelligence controls.</p>
          </div>
        </Card>
      </section>
    </div>
  );
}
