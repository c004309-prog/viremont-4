import { LockedFeatureCard } from "@/components/dashboard/locked-feature-card";
import { Card } from "@/components/ui/card";
import { buildBasicAnalytics, buildCategoryBreakdown, buildInsights, buildMonthlyTrend } from "@/lib/finance";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { analyticsHistoryLimit, hasPremiumAccess } from "@/lib/tiers";
import { currency } from "@/lib/utils";

export default async function AnalyticsPage() {
  const session = await requireSession();
  const hasPremium = hasPremiumAccess(session.user.tier);
  const limit = analyticsHistoryLimit(session.user.tier);

  const [transactions, investments] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" },
      ...(typeof limit === "number" ? { take: limit } : {})
    }),
    hasPremium
      ? prisma.investment.findMany({
          where: { userId: session.user.id },
          orderBy: { boughtAt: "desc" }
        })
      : Promise.resolve([])
  ]);

  const plainTransactions = transactions.map((transaction) => ({
    amount: Number(transaction.amount),
    category: transaction.category,
    description: transaction.description,
    occurredAt: transaction.occurredAt,
    type: transaction.type
  }));

  const analytics = buildBasicAnalytics(plainTransactions);
  const categories = buildCategoryBreakdown(plainTransactions).slice(0, 6);
  const monthlyTrend = buildMonthlyTrend(plainTransactions, hasPremium ? 6 : 3);
  const insights = hasPremium ? buildInsights(plainTransactions) : [];

  const unresolvedPositions = hasPremium
    ? await Promise.all(
        investments.map(async (investment) => {
          try {
            const quote = await getLiveQuote(investment.symbol);
            const metrics = calculateInvestmentMetrics({ ...investment, livePrice: quote.price });
            return {
              symbol: investment.symbol,
              currentValue: metrics.currentValue,
              profitLoss: metrics.profitLoss
            };
          } catch {
            return null;
          }
        })
      )
    : [];

  const positions = unresolvedPositions.filter((position): position is NonNullable<(typeof unresolvedPositions)[number]> => position !== null);
  const portfolioValue = positions.reduce((sum, position) => sum + position.currentValue, 0);
  const portfolioProfit = positions.reduce((sum, position) => sum + position.profitLoss, 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <Card className="space-y-5 border-gold/20 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_50%,rgba(255,255,255,0.02)_100%)]">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Analytics</p>
            <h2 className="text-4xl font-semibold text-white">Free gets recent analytics. Pro gets the full reporting layer.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">
              Core insights remain available without a paywall, while advanced trends, exports, and spending intelligence stay reserved for premium access.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Balance</p>
              <p className="mt-3 text-3xl font-semibold text-white">{currency(analytics.balance)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent income</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-300">{currency(analytics.income)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent expenses</p>
              <p className="mt-3 text-3xl font-semibold text-rose-300">{currency(analytics.expenses)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Analytics window</p>
              <p className="mt-3 text-3xl font-semibold text-white">{hasPremium ? "Full" : "Recent"}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Basic analytics</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Visible to every account</h2>
          </div>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Recent category analysis and transaction-derived cash posture remain on the free tier.</p>
            <p>Only advanced reports, insights, exports, and live portfolio intelligence are restricted.</p>
            <p>{hasPremium ? "This workspace is currently unlocked for full analytics." : "Upgrade when you need full trend history, alerts, and export workflows."}</p>
          </div>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Category breakdown</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Spending distribution</h2>
          </div>
          <div className="space-y-3">
            {categories.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400">Add expense transactions to populate analytics.</div>
            ) : (
              categories.map((entry) => (
                <div key={entry.category} className="rounded-[24px] border border-white/10 bg-black/20 px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">{entry.category}</p>
                    <p className="text-sm text-slate-300">{currency(entry.total)}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{entry.count} recorded expense entries.</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Trend view</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{hasPremium ? "Full trend report" : "Recent trend snapshot"}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {monthlyTrend.map((entry) => (
              <div key={entry.label} className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{entry.label}</p>
                <p className="mt-3 text-lg font-semibold text-white">{currency(entry.net)}</p>
                <p className="mt-2 text-sm text-slate-400">Income {currency(entry.income)} | Expense {currency(entry.expenses)}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {hasPremium ? (
        <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
          <Card className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Insights engine</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Spending patterns and alerts</h2>
            </div>
            <div className="space-y-3">
              {insights.length === 0 ? (
                <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400">Not enough transaction history yet to generate pattern insights.</div>
              ) : (
                insights.map((insight) => (
                  <div key={insight.title} className="rounded-[24px] border border-white/10 bg-black/20 px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold text-white">{insight.title}</p>
                      <span className={insight.severity === "alert" ? "text-xs uppercase tracking-[0.2em] text-rose-300" : insight.severity === "positive" ? "text-xs uppercase tracking-[0.2em] text-emerald-300" : "text-xs uppercase tracking-[0.2em] text-slate-500"}>
                        {insight.severity}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-slate-400">{insight.detail}</p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Portfolio performance</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Linked premium view</h2>
            </div>
            <div className="grid gap-4">
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Portfolio value</p>
                <p className="mt-3 text-3xl font-semibold text-white">{currency(portfolioValue)}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Aggregate P/L</p>
                <p className={portfolioProfit >= 0 ? "mt-3 text-3xl font-semibold text-emerald-300" : "mt-3 text-3xl font-semibold text-rose-300"}>
                  {currency(portfolioProfit)}
                </p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Export center</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <a className="inline-flex items-center justify-center rounded-2xl bg-gold px-5 py-3 text-sm font-semibold tracking-[0.08em] text-midnight transition hover:-translate-y-0.5" href="/api/exports/report?format=csv">
                    Export CSV
                  </a>
                  <a className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-3 text-sm font-semibold tracking-[0.08em] text-white transition hover:-translate-y-0.5 hover:bg-white/[0.11]" href="/api/exports/report?format=pdf">
                    Export PDF
                  </a>
                </div>
              </div>
            </div>
          </Card>
        </section>
      ) : (
        <section className="grid gap-6 xl:grid-cols-2">
          <LockedFeatureCard
            title="Advanced analytics"
            description="Full reports, extended trends, and multi-period analysis stay premium so the free tier remains useful without giving away the entire intelligence layer."
            bullets={["Full historical trend reports across the entire ledger.", "Deeper monthly and category-level trend views.", "Cross-module reporting that combines finance and investments."]}
          />
          <LockedFeatureCard
            title="Insights and exports"
            description="Spending alerts, pattern detection, and report exports are feature-gated in both UI and backend."
            bullets={["Spending pattern detection and alerting.", "CSV and PDF exports from server-side report routes.", "Unlimited transaction history for long-range review."]}
          />
        </section>
      )}
    </div>
  );
}
