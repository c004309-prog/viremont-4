import { PremiumGate } from "@/components/dashboard/premium-gate";
import { InvestmentForm } from "@/components/forms/investment-form";
import { Card } from "@/components/ui/card";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { canAccessInvestments, isStudentTier } from "@/lib/tiers";
import { currency, percentage } from "@/lib/utils";

export default async function InvestmentsPage() {
  const session = await requireSession();
  const canUseInvestments = canAccessInvestments(session.user.tier);
  const studentTier = isStudentTier(session.user.tier);

  if (!canUseInvestments) {
    return (
      <div className="space-y-6">
        <section className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Portfolio module</p>
          <h2 className="text-4xl font-semibold leading-[0.98] text-white">Student and Pro are where the investment features begin.</h2>
          <p className="max-w-3xl text-base leading-8 text-slate-300">
            Live holdings, marked value, current price, and profit and loss are separated from the free ledger. Free stays focused on finance control. Student and Pro unlock the market-facing layer.
          </p>
        </section>
        <PremiumGate />
      </div>
    );
  }

  const investments = await prisma.investment.findMany({
    where: { userId: session.user.id },
    orderBy: { boughtAt: "desc" }
  });

  const positions = await Promise.all(
    investments.map(async (investment) => {
      try {
        const quote = await getLiveQuote(investment.symbol);
        return {
          investment,
          quote,
          metrics: calculateInvestmentMetrics({ ...investment, livePrice: quote.price })
        };
      } catch {
        return null;
      }
    })
  );

  const validPositions = positions.filter((position): position is NonNullable<(typeof positions)[number]> => position !== null);
  const portfolioValue = validPositions.reduce((sum, position) => sum + position.metrics.currentValue, 0);
  const portfolioProfit = validPositions.reduce((sum, position) => sum + position.metrics.profitLoss, 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.86fr]">
        <Card className="space-y-5 border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))]">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Live portfolio layer</p>
            <h2 className="text-4xl font-semibold leading-[0.98] text-white">Holdings should look and behave like a portfolio book, not a side widget.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">
              Positions are valued against live quotes retrieved server-side. Student and Pro both unlock this layer. Pro keeps the broader reporting and export controls elsewhere in the platform.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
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
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Access tier</p>
              <p className="mt-3 text-3xl font-semibold text-white">{studentTier ? "Student" : "Pro"}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Position intake</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Add holding</h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              Record the asset, symbol, quantity, and buy basis. The application calculates current value and P/L from the live price server-side.
            </p>
          </div>
          <InvestmentForm />
        </Card>
      </section>

      <Card className="space-y-4 p-0">
        <div className="border-b border-white/10 px-6 py-5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Position book</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Active holdings</h2>
        </div>
        <div className="space-y-4 px-6 py-5">
          {validPositions.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
              {investments.length === 0
                ? "No holdings added yet. Add a first position to activate the portfolio book."
                : "Quotes are currently unavailable. Check market data configuration or cached quote availability."}
            </div>
          ) : (
            validPositions.map(({ investment, quote, metrics }) => (
              <div key={investment.id} className="rounded-lg border border-white/10 bg-white/[0.03] p-5">
                <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="text-2xl font-semibold text-white">
                          {investment.assetName} <span className="text-gold">({investment.symbol})</span>
                        </p>
                        <p className="mt-2 text-sm text-slate-400">
                          {Number(investment.quantity)} units acquired at {currency(Number(investment.buyPrice))}
                        </p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0b121b] px-4 py-3">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Live price</p>
                        <p className="mt-2 text-xl font-semibold text-white">{currency(quote.price)}</p>
                      </div>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="rounded-lg border border-white/10 bg-[#0b121b] p-4">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Invested</p>
                        <p className="mt-2 text-lg font-semibold text-white">{currency(metrics.investedAmount)}</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0b121b] p-4">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Current value</p>
                        <p className="mt-2 text-lg font-semibold text-white">{currency(metrics.currentValue)}</p>
                      </div>
                      <div className="rounded-lg border border-white/10 bg-[#0b121b] p-4">
                        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Purchase date</p>
                        <p className="mt-2 text-lg font-semibold text-white">{new Date(investment.boughtAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-1">
                    <div className="rounded-lg border border-white/10 bg-[#0b121b] p-4">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Profit / loss</p>
                      <p className={metrics.profitLoss >= 0 ? "mt-2 text-2xl font-semibold text-emerald-300" : "mt-2 text-2xl font-semibold text-rose-300"}>
                        {currency(metrics.profitLoss)}
                      </p>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[#0b121b] p-4">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Percentage change</p>
                      <p className={metrics.percentageChange >= 0 ? "mt-2 text-2xl font-semibold text-emerald-300" : "mt-2 text-2xl font-semibold text-rose-300"}>
                        {percentage(metrics.percentageChange)}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
}
