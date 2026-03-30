import { LockedFeatureCard } from "@/components/dashboard/locked-feature-card";
import { Card } from "@/components/ui/card";
import {
  buildBasicAnalytics,
  buildCashflowHealth,
  buildCategoryBreakdown,
  buildCategoryMomentum,
  buildInsights,
  buildMonthlyTrend,
  buildPeriodComparison,
  buildRecurringExpenseCandidates
} from "@/lib/finance";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import {
  analyticsHistoryLimit,
  analyticsTrendMonths,
  canAccessAdvancedAnalytics,
  canAccessInsightsEngine,
  canAccessInvestments,
  isStudentTier
} from "@/lib/tiers";
import { currency, percentage } from "@/lib/utils";

function formatPercent(value: number | null) {
  return value === null ? "n/a" : percentage(value);
}

function formatRunway(value: number | null) {
  return value === null ? "n/a" : `${value.toFixed(1)} mo`;
}

export default async function AnalyticsPage() {
  const session = await requireSession();
  const canUseAdvancedAnalytics = canAccessAdvancedAnalytics(session.user.tier);
  const canUseInsights = canAccessInsightsEngine(session.user.tier);
  const canUseInvestments = canAccessInvestments(session.user.tier);
  const studentTier = isStudentTier(session.user.tier);
  const limit = analyticsHistoryLimit(session.user.tier);
  const trendMonths = analyticsTrendMonths(session.user.tier);

  const [transactions, investments] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" },
      ...(typeof limit === "number" ? { take: limit } : {})
    }),
    canUseInvestments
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
  const monthlyTrend = buildMonthlyTrend(plainTransactions, trendMonths);
  const periodComparison = canUseAdvancedAnalytics ? buildPeriodComparison(plainTransactions, 30) : null;
  const cashflowHealth = canUseAdvancedAnalytics ? buildCashflowHealth(plainTransactions, trendMonths) : null;
  const recurringCandidates = canUseAdvancedAnalytics ? buildRecurringExpenseCandidates(plainTransactions).slice(0, 5) : [];
  const categoryMomentum = canUseAdvancedAnalytics ? buildCategoryMomentum(plainTransactions, 30).slice(0, 5) : [];
  const insights = canUseInsights ? buildInsights(plainTransactions) : [];

  const unresolvedPositions = canUseInvestments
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
      <section className="grid gap-6 xl:grid-cols-[1fr_0.84fr]">
        <Card className="space-y-5 border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))]">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Analytics workbench</p>
            <h2 className="text-4xl font-semibold leading-[0.98] text-white">Each tier should have a different reporting ceiling.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">
              Free keeps recent reporting. Student unlocks the advanced analytics workbench and portfolio-linked review. Pro adds the insights engine, exports, and unrestricted reporting depth.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Balance</p>
              <p className="mt-3 text-3xl font-semibold text-white">{currency(analytics.balance)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Average expense</p>
              <p className="mt-3 text-3xl font-semibold text-rose-300">{currency(analytics.averageExpense)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Window</p>
              <p className="mt-3 text-3xl font-semibold text-white">{canUseInsights ? "Full" : canUseAdvancedAnalytics ? "Advanced" : "Recent"}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Trend depth</p>
              <p className="mt-3 text-3xl font-semibold text-white">{trendMonths}m</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Tier split</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Analytics access map</h2>
          </div>
          <div className="space-y-3 text-sm leading-7 text-slate-300">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
              Free: recent analytics, category review, and limited trend history.
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
              Student: advanced analytics, period comparison, cashflow health, recurring charges, category momentum, and portfolio-linked reporting.
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
              Pro: insights engine, exports, and unrestricted reporting depth on top of the Student analytics layer.
            </div>
          </div>
        </Card>
      </section>

      {canUseAdvancedAnalytics ? (
        <section className="grid gap-6 xl:grid-cols-[1.02fr_0.98fr]">
          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Period comparison</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Latest 30 days versus prior 30 days</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Current window</p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Income</span>
                    <span className="font-medium text-emerald-300">{currency(periodComparison?.current.income || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Expenses</span>
                    <span className="font-medium text-rose-300">{currency(periodComparison?.current.expenses || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Net</span>
                    <span className="font-medium text-white">{currency(periodComparison?.current.net || 0)}</span>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Versus prior window</p>
                <div className="mt-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Income change</span>
                    <span className="font-medium text-white">{formatPercent(periodComparison?.change.income ?? null)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Expense change</span>
                    <span className="font-medium text-white">{formatPercent(periodComparison?.change.expenses ?? null)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Net change</span>
                    <span className="font-medium text-white">{formatPercent(periodComparison?.change.net ?? null)}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Cashflow health</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Average operating position</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Average income</p>
                <p className="mt-3 text-2xl font-semibold text-emerald-300">{currency(cashflowHealth?.averageIncome || 0)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Average expenses</p>
                <p className="mt-3 text-2xl font-semibold text-rose-300">{currency(cashflowHealth?.averageExpenses || 0)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Savings rate</p>
                <p className="mt-3 text-2xl font-semibold text-white">{formatPercent(cashflowHealth?.savingsRate ?? null)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Cash runway</p>
                <p className="mt-3 text-2xl font-semibold text-white">{formatRunway(cashflowHealth?.runwayMonths ?? null)}</p>
              </div>
            </div>
          </Card>
        </section>
      ) : null}

      <section className="grid gap-6 xl:grid-cols-[0.84fr_1.16fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Category review</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Spending distribution</h2>
          </div>
          <div className="space-y-3">
            {categories.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
                Add expense transactions to generate category reporting.
              </div>
            ) : (
              categories.map((entry) => (
                <div key={entry.category} className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-medium text-white">{entry.category}</p>
                    <p className="text-sm text-slate-300">{currency(entry.total)}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{entry.count} expense entries recorded.</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Trend board</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">{canUseInsights ? "Full trend view" : canUseAdvancedAnalytics ? "Extended trend view" : "Recent trend view"}</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {monthlyTrend.map((entry) => (
              <div key={entry.label} className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">{entry.label}</p>
                <p className="mt-3 text-2xl font-semibold text-white">{currency(entry.net)}</p>
                <p className="mt-2 text-sm leading-7 text-slate-500">
                  Income {currency(entry.income)} | Expense {currency(entry.expenses)}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      {canUseAdvancedAnalytics ? (
        <section className="grid gap-6 xl:grid-cols-[1fr_1fr]">
          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Recurring charges</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Repeated payment candidates</h2>
            </div>
            <div className="space-y-3">
              {recurringCandidates.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
                  Not enough repeated expense patterns yet to identify recurring charges.
                </div>
              ) : (
                recurringCandidates.map((candidate) => (
                  <div key={`${candidate.category}-${candidate.label}`} className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="font-medium text-white">{candidate.label}</p>
                        <p className="mt-1 text-sm text-slate-500">{candidate.category}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-300">{currency(candidate.averageAmount)}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.2em] text-slate-500">{candidate.occurrences} hits</p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-400">
                      Seen across {candidate.distinctMonths} months{candidate.cadenceDays ? `, roughly every ${candidate.cadenceDays.toFixed(0)} days.` : "."}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Category momentum</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Which categories are moving</h2>
            </div>
            <div className="space-y-3">
              {categoryMomentum.length === 0 ? (
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
                  There is not enough comparative data yet to calculate category momentum.
                </div>
              ) : (
                categoryMomentum.map((entry) => (
                  <div key={entry.category} className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-medium text-white">{entry.category}</p>
                      <span className={entry.delta >= 0 ? "text-sm font-medium text-rose-300" : "text-sm font-medium text-emerald-300"}>
                        {entry.change === null ? "n/a" : percentage(entry.change)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-slate-400">
                      Current {currency(entry.current)} | Prior {currency(entry.previous)} | Delta {currency(entry.delta)}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </section>
      ) : null}

      {canUseInvestments ? (
        <section className="grid gap-6 xl:grid-cols-[1fr_0.86fr]">
          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Portfolio-linked reporting</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Market exposure in context</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Portfolio value</p>
                <p className="mt-3 text-3xl font-semibold text-white">{currency(portfolioValue)}</p>
              </div>
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
                <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Aggregate P/L</p>
                <p className={portfolioProfit >= 0 ? "mt-3 text-3xl font-semibold text-emerald-300" : "mt-3 text-3xl font-semibold text-rose-300"}>
                  {currency(portfolioProfit)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{canUseInsights ? "Pro-only controls" : "Tier boundary"}</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">{canUseInsights ? "Insights and exports" : "What Pro adds on top of Student"}</h2>
            </div>
            {canUseInsights ? (
              <div className="space-y-3">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                  <p className="font-medium text-white">Insights engine</p>
                  <p className="mt-2 text-sm leading-7 text-slate-400">Pattern-driven signals on spend concentration, runway, cash burn, and recurring obligations.</p>
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                  <p className="font-medium text-white">Export center</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gold/35 bg-[linear-gradient(180deg,#d7b15a,#b78d35)] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-midnight transition hover:-translate-y-0.5" href="/api/exports/report?format=csv">
                      Export CSV
                    </a>
                    <a className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-white transition hover:-translate-y-0.5 hover:bg-white/[0.06]" href="/api/exports/report?format=pdf">
                      Export PDF
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4 text-sm leading-7 text-slate-300">
                  Student unlocks advanced analytics and the live portfolio module.
                </div>
                <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4 text-sm leading-7 text-slate-300">
                  Pro adds the insights engine, export routes, and unlimited reporting depth.
                </div>
              </div>
            )}
          </Card>
        </section>
      ) : null}

      {!canUseAdvancedAnalytics ? (
        <section className="grid gap-6 xl:grid-cols-2">
          <LockedFeatureCard
            title="Student analytics layer"
            description="Student is no longer just a cheaper Pro label. It unlocks its own analytical toolkit beyond the free reporting slice."
            bullets={[
              "Period comparison across recent windows.",
              "Cashflow health with savings rate, expense ratio, and runway estimates.",
              "Recurring charge detection, category momentum, and live portfolio reporting."
            ]}
          />
          <LockedFeatureCard
            title="Pro intelligence layer"
            description="Pro now sits above Student instead of duplicating it. It adds the deeper intelligence and export controls."
            bullets={[
              "Insights engine and alert-style pattern detection.",
              "CSV and PDF export routes.",
              "Unlimited reporting depth and full-history review."
            ]}
          />
        </section>
      ) : null}

      {studentTier ? (
        <LockedFeatureCard
          title="Pro-only analytics tools"
          description="Student unlocks the advanced analytics workbench, but Pro keeps the highest-value output layer separate."
          bullets={[
            "Insights engine with concentration, burn-rate, and runway signals.",
            "CSV and PDF exports from the reporting surface.",
            "Unlimited reporting depth beyond the Student history ceiling."
          ]}
        />
      ) : null}
    </div>
  );
}
