import { PremiumGate } from "@/components/dashboard/premium-gate";
import { InvestmentForm } from "@/components/forms/investment-form";
import { Card } from "@/components/ui/card";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { hasPremiumAccess } from "@/lib/tiers";
import { currency, percentage } from "@/lib/utils";

export default async function InvestmentsPage() {
  const session = await requireSession();
  const hasPremium = hasPremiumAccess(session.user.tier);

  if (!hasPremium) {
    return (
      <div className="space-y-6">
        <section className="space-y-3">
          <p className="text-xs uppercase tracking-[0.26em] text-gold">Investments</p>
          <h2 className="text-4xl font-semibold text-white">This is where the product starts to justify a premium tier.</h2>
          <p className="max-w-3xl text-base leading-8 text-slate-300">
            Live holdings, current mark-to-market value, and quote-backed P/L calculations live here. Free accounts should see that this surface is materially different, not just cosmetically gated.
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
      <section className="grid gap-6 xl:grid-cols-[1fr_0.82fr]">
        <Card className="space-y-5 border-gold/20 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_50%,rgba(255,255,255,0.02)_100%)]">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Live market layer</p>
            <h2 className="text-4xl font-semibold text-white">Holdings, live quotes, and P/L should feel like a premium surface.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">This module is where Viremont stops being a budget finance tracker and starts acting like a capital dashboard.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Portfolio value</p>
              <p className="mt-3 text-3xl font-semibold text-white">{currency(portfolioValue)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Aggregate P/L</p>
              <p className={portfolioProfit >= 0 ? "mt-3 text-3xl font-semibold text-emerald-300" : "mt-3 text-3xl font-semibold text-rose-300"}>
                {currency(portfolioProfit)}
              </p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Tracked positions</p>
              <p className="mt-3 text-3xl font-semibold text-white">{investments.length}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Position intake</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Add holding</h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">Record the asset, symbol, quantity, and buy basis. Quote retrieval and derived metrics are calculated server-side.</p>
          </div>
          <InvestmentForm />
        </Card>
      </section>

      <Card className="space-y-4">
        <div>
          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Portfolio book</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">Active positions</h2>
        </div>
        <div className="space-y-4">
          {validPositions.length === 0 ? (
            <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400">
              {investments.length === 0 ? "No holdings added yet. Add your first position to activate the portfolio surface." : "Quotes are currently unavailable. Check your Alpha Vantage configuration or cached data."}
            </div>
          ) : (
            validPositions.map(({ investment, quote, metrics }) => (
              <div key={investment.id} className="rounded-[26px] border border-white/10 bg-black/20 p-5">
                <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-2xl font-semibold text-white">
                          {investment.assetName} <span className="text-gold">({investment.symbol})</span>
                        </p>
                        <p className="mt-2 text-sm text-slate-400">
                          {Number(investment.quantity)} units acquired at {currency(Number(investment.buyPrice))}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-[#08111f]/85 px-4 py-3 text-right">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Live price</p>
                        <p className="mt-2 text-xl font-semibold text-white">{currency(quote.price)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-[#08111f]/85 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Current value</p>
                      <p className="mt-2 text-xl font-semibold text-white">{currency(metrics.currentValue)}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#08111f]/85 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Profit / loss</p>
                      <p className={metrics.profitLoss >= 0 ? "mt-2 text-xl font-semibold text-emerald-300" : "mt-2 text-xl font-semibold text-rose-300"}>
                        {currency(metrics.profitLoss)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-[#08111f]/85 p-4">
                      <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Change</p>
                      <p className={metrics.percentageChange >= 0 ? "mt-2 text-xl font-semibold text-emerald-300" : "mt-2 text-xl font-semibold text-rose-300"}>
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
