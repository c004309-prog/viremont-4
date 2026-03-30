import Link from "next/link";
import type { Route } from "next";
import { LockedFeatureCard } from "@/components/dashboard/locked-feature-card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Card } from "@/components/ui/card";
import { buildBalance, uniqueCategories } from "@/lib/finance";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import {
  FREE_TRANSACTION_LIMIT,
  STUDENT_TRANSACTION_LIMIT,
  canAccessAdvancedAnalytics,
  canAccessInsightsEngine,
  canAccessInvestments,
  canAccessUnlimitedHistory,
  formatTierLabel,
  isStudentTier,
  transactionHistoryLimit
} from "@/lib/tiers";
import { currency } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requireSession();
  const canUseInvestments = canAccessInvestments(session.user.tier);
  const canUseAdvancedAnalytics = canAccessAdvancedAnalytics(session.user.tier);
  const canUseInsights = canAccessInsightsEngine(session.user.tier);
  const hasUnlimitedHistory = canAccessUnlimitedHistory(session.user.tier);
  const studentTier = isStudentTier(session.user.tier);
  const historyLimit = transactionHistoryLimit(session.user.tier);

  const [allTransactions, visibleTransactions, investments] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" }
    }),
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" },
      ...(typeof historyLimit === "number" ? { take: historyLimit } : {})
    }),
    prisma.investment.findMany({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" }
    })
  ]);

  const plainTransactions = allTransactions.map((transaction) => ({
    amount: Number(transaction.amount),
    category: transaction.category,
    description: transaction.description,
    occurredAt: transaction.occurredAt,
    type: transaction.type
  }));

  const cashBalance = buildBalance(plainTransactions);

  const portfolio = canUseInvestments
    ? await Promise.all(
        investments.map(async (investment) => {
          try {
            const quote = await getLiveQuote(investment.symbol);
            return calculateInvestmentMetrics({ ...investment, livePrice: quote.price });
          } catch {
            return null;
          }
        })
      )
    : [];

  const validPortfolio = portfolio.filter((item): item is NonNullable<(typeof portfolio)[number]> => item !== null);
  const portfolioValue = validPortfolio.reduce((sum, item) => sum + item.currentValue, 0);
  const totalProfit = validPortfolio.reduce((sum, item) => sum + item.profitLoss, 0);
  const categoryCount = uniqueCategories(plainTransactions).length;

  const workspaceModules: Array<{
    title: string;
    href: Route;
    status: string;
    detail: string;
    meta: string;
  }> = [
    {
      title: "Ledger",
      href: "/dashboard/finance",
      status: "Free core",
      detail: "Transactions, categories, balance control, and the operational finance layer.",
      meta: `${allTransactions.length} entries`
    },
    {
      title: "Reports",
      href: "/dashboard/analytics",
      status: canUseInsights ? "Pro analytics" : canUseAdvancedAnalytics ? "Student analytics" : "Recent view only",
      detail: "Reporting, trends, comparisons, and the higher analytical tiers.",
      meta: canUseInsights ? "Insights + exports" : canUseAdvancedAnalytics ? "Advanced workbench" : "Recent analytics"
    },
    {
      title: "Portfolio",
      href: "/dashboard/investments",
      status: canUseInvestments ? (studentTier ? "Student access" : "Pro access") : "Locked on Free",
      detail: "Live market data, current value, profit and loss, and position performance.",
      meta: canUseInvestments ? `${investments.length} positions` : "Upgrade required"
    },
    {
      title: "Billing",
      href: "/dashboard/billing",
      status: formatTierLabel(session.user.tier),
      detail: "Free, Student, and Pro are stored separately and enforced per feature.",
      meta: canUseInsights ? "Full tier" : canUseAdvancedAnalytics ? "Mid tier" : "Entry tier"
    }
  ];

  const historyDetail = hasUnlimitedHistory
    ? "Unlimited review depth is active."
    : studentTier
      ? `Student accounts currently see the latest ${STUDENT_TRANSACTION_LIMIT} records.`
      : `Free accounts currently see the latest ${FREE_TRANSACTION_LIMIT} records.`;

  const featureState = canUseInsights ? "Pro" : canUseAdvancedAnalytics ? "Student" : "Free";
  const featureStateDetail = canUseInsights
    ? "Insights, exports, unlimited history, and the advanced workbench are active."
    : canUseAdvancedAnalytics
      ? "Advanced analytics and the portfolio module are active. Pro-only insights and exports remain locked."
      : "Ledger and recent analytics remain active while Student and Pro modules stay visible but gated.";

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.04fr_0.96fr]">
        <Card className="overflow-hidden border-gold/20 bg-[linear-gradient(180deg,rgba(18,24,36,0.95),rgba(10,14,21,0.98))] p-0">
          <div className="border-b border-white/10 px-6 py-6">
            <p className="text-[11px] uppercase tracking-[0.24em] text-gold">Workspace overview</p>
            <h2 className="mt-3 max-w-4xl text-5xl font-semibold leading-[0.92] text-white">The tiers now split by capability, not just by price.</h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-slate-300">
              Free owns the ledger. Student owns the advanced workbench and live portfolio. Pro owns insights, exports, and unrestricted review depth. The dashboard should make that separation obvious.
            </p>
          </div>
          <div className="grid gap-4 px-6 py-6 md:grid-cols-3">
            <div className="rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_45%,rgba(8,12,18,0.95)_100%)] p-5 md:col-span-2">
              <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Capital view</p>
              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-400">Ledger balance</p>
                  <p className="mt-2 text-4xl font-semibold text-white">{currency(cashBalance)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Portfolio value</p>
                  <p className="mt-2 text-4xl font-semibold text-white">{canUseInvestments ? currency(portfolioValue) : "Locked"}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Portfolio P/L</p>
                  <p className={`mt-2 text-4xl font-semibold ${canUseInvestments ? (totalProfit >= 0 ? "text-emerald-300" : "text-rose-300") : "text-gold"}`}>
                    {canUseInvestments ? currency(totalProfit) : "Student"}
                  </p>
                </div>
              </div>
            </div>
            <div className="grid gap-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Tier</p>
                <p className="mt-2 text-2xl font-semibold text-white">{formatTierLabel(session.user.tier)}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Transactions</p>
                <p className="mt-2 text-2xl font-semibold text-white">{allTransactions.length}</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Categories</p>
                <p className="mt-2 text-2xl font-semibold text-white">{categoryCount}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Modules</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Where the tier features live</h2>
          </div>
          <div className="space-y-3">
            {workspaceModules.map((module) => (
              <Link key={module.title} href={module.href} className="block rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 transition hover:border-gold/25 hover:bg-white/[0.05]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-white">{module.title}</p>
                    <p className="mt-2 text-sm leading-7 text-slate-400">{module.detail}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{module.status}</p>
                    <p className="mt-2 text-sm text-slate-300">{module.meta}</p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Ledger balance" value={currency(cashBalance)} detail="Calculated across the full ledger, not a manually maintained summary." tone="positive" />
        <MetricCard label="Visible history" value={String(visibleTransactions.length)} detail={historyDetail} />
        <MetricCard label="Feature state" value={featureState} detail={featureStateDetail} tone="premium" />
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.92fr_1.08fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Capability map</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Tier-specific feature ownership</h2>
          </div>
          <div className="space-y-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <p className="font-semibold text-white">Free</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">Transaction CRUD, categories, balance calculation, dashboard access, and recent analytics.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <p className="font-semibold text-white">Student</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">Advanced analytics, live portfolio, market data, and extended history without Pro-only exports and insights.</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
              <p className="font-semibold text-white">Pro</p>
              <p className="mt-2 text-sm leading-7 text-slate-400">Insights engine, exports, and unlimited review depth on top of the Student feature layer.</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Ledger feed</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Recent activity</h2>
            </div>
            <p className="text-sm text-slate-500">{historyDetail}</p>
          </div>
          <div className="space-y-3">
            {visibleTransactions.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4 md:grid-cols-[1.1fr_auto_auto] md:items-center">
                <div>
                  <p className="font-medium text-white">{transaction.category}</p>
                  <p className="mt-1 text-sm text-slate-500">{transaction.description || "No description"}</p>
                </div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{transaction.type}</p>
                <p className="text-sm font-medium text-slate-200">{currency(Number(transaction.amount))}</p>
              </div>
            ))}
            {visibleTransactions.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
                No transactions recorded yet. Start with the ledger module to populate the workspace.
              </div>
            ) : null}
          </div>
        </Card>
      </section>

      {!canUseAdvancedAnalytics ? (
        <section className="grid gap-6 xl:grid-cols-2">
          <LockedFeatureCard
            title="Student tier modules"
            description="Student is now its own middle tier. It is not just a cheaper copy of Pro."
            bullets={[
              "Advanced analytics workbench with comparison and cashflow health tools.",
              "Live portfolio tracking with current value, profit and loss, and live market data.",
              `Extended review depth up to ${STUDENT_TRANSACTION_LIMIT} transaction records.`
            ]}
          />
          <LockedFeatureCard
            title="Pro-only controls"
            description="Pro now sits above Student instead of sharing the same feature bucket."
            bullets={[
              "Insights engine and alert-style financial signals.",
              "CSV and PDF export routes.",
              "Unlimited transaction and reporting history."
            ]}
          />
        </section>
      ) : null}

      {studentTier ? (
        <LockedFeatureCard
          title="Pro-only layer"
          description="Student unlocks the workbench and portfolio, but Pro keeps the highest-value reporting controls separate."
          bullets={[
            "Insights engine and pattern-driven alerts.",
            "CSV and PDF exports.",
            "Unlimited review depth instead of the Student history ceiling."
          ]}
        />
      ) : null}
    </div>
  );
}
