import { LockedFeatureCard } from "@/components/dashboard/locked-feature-card";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Card } from "@/components/ui/card";
import { buildBalance, uniqueCategories } from "@/lib/finance";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { FREE_TRANSACTION_LIMIT, formatTierLabel, hasPremiumAccess, transactionHistoryLimit } from "@/lib/tiers";
import { currency } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await requireSession();
  const hasPremium = hasPremiumAccess(session.user.tier);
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

  const portfolio = hasPremium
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
  const incomeTransactions = allTransactions.filter((item) => item.type === "INCOME").length;
  const expenseTransactions = allTransactions.filter((item) => item.type === "EXPENSE").length;
  const categoryCount = uniqueCategories(plainTransactions).length;

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden border-gold/20 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.16),rgba(255,255,255,0.03)_45%,rgba(255,255,255,0.02)_100%)]">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-[0.28em] text-gold">Overview</p>
              <h2 className="text-5xl font-semibold leading-[1.04] text-white">A financial workspace that treats your money like a system, not a spreadsheet.</h2>
              <p className="max-w-3xl text-base leading-8 text-slate-300">
                Core ledger functionality stays available to every user. The paid layer adds deeper analytics, live market intelligence, exports, and insight tooling on top.
              </p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Cash posture</p>
                <p className="mt-3 text-3xl font-semibold text-white">{currency(cashBalance)}</p>
                <p className="mt-2 text-sm text-slate-400">Calculated from the full transaction ledger, not just the visible slice.</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Holdings tracked</p>
                <p className="mt-3 text-3xl font-semibold text-white">{investments.length}</p>
                <p className="mt-2 text-sm text-slate-400">{hasPremium ? "Live valuation enabled." : "Upgrade to activate live valuation."}</p>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Plan access</p>
                <p className="mt-3 text-3xl font-semibold text-white">{formatTierLabel(session.user.tier)}</p>
                <p className="mt-2 text-sm text-slate-400">{hasPremium ? "Full investment and export analytics available." : "Recent analytics and ledger management remain unlocked."}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="space-y-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Activity pulse</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Operating shape</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-[24px] border border-white/10 bg-[#08111f]/80 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Income entries</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-300">{incomeTransactions}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-[#08111f]/80 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Expense entries</p>
              <p className="mt-3 text-3xl font-semibold text-rose-300">{expenseTransactions}</p>
            </div>
          </div>
          <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
            <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Ledger categories</p>
            <p className="mt-3 text-3xl font-semibold text-white">{categoryCount}</p>
            <p className="mt-2 text-sm text-slate-400">Categories remain part of the core ledger experience.</p>
          </div>
        </Card>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <MetricCard label="Cash balance" value={currency(cashBalance)} detail="Computed across the full user ledger." tone="positive" />
        <MetricCard
          label="Transactions tracked"
          value={String(allTransactions.length)}
          detail={hasPremium ? "Unlimited transaction history is available." : `Free tier UI shows the latest ${FREE_TRANSACTION_LIMIT} records.`}
        />
        <MetricCard
          label="Portfolio P/L"
          value={hasPremium ? currency(totalProfit) : "Upgrade"}
          detail={hasPremium ? `${currency(portfolioValue)} marked to current quote levels.` : "Premium access unlocks live holdings intelligence."}
          tone="premium"
        />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">System architecture</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">What this workspace already enforces</h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">User-scoped data</p>
              <p className="mt-3 text-sm leading-7 text-slate-400">Every finance and investment query resolves against the authenticated user only.</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Server-held market logic</p>
              <p className="mt-3 text-sm leading-7 text-slate-400">Alpha Vantage access stays behind server routes with cached responses to protect rate limits.</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-sm font-semibold text-white">Tier-aware access</p>
              <p className="mt-3 text-sm leading-7 text-slate-400">Advanced analytics, exports, insights, and investment live pricing remain blocked until upgrade.</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Visible ledger window</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">What you can review right now</h2>
          </div>
          <div className="space-y-3">
            {visibleTransactions.slice(0, 3).map((transaction) => (
              <div key={transaction.id} className="rounded-[22px] border border-white/10 bg-black/20 px-4 py-4 text-sm leading-7 text-slate-300">
                {transaction.category} | {transaction.type} | {currency(Number(transaction.amount))}
              </div>
            ))}
            {visibleTransactions.length === 0 ? (
              <div className="rounded-[22px] border border-white/10 bg-black/20 px-4 py-4 text-sm leading-7 text-slate-300">No transactions recorded yet.</div>
            ) : null}
          </div>
        </Card>
      </section>

      {!hasPremium ? (
        <LockedFeatureCard
          title="Premium intelligence remains available to upgrade into"
          description="The free workspace retains transaction management, categories, balance, dashboard access, and recent analytics. Pro adds the deeper capital layer on top."
          bullets={["Advanced reports and extended trend windows.", "Insights engine with spending patterns and alerts.", "Live portfolio tracking and report exports."]}
        />
      ) : null}
    </div>
  );
}
