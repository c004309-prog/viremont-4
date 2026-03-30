import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { buildReportCsv, buildReportPdf } from "@/lib/exports";
import { getLiveQuote } from "@/lib/market-data";
import { calculateInvestmentMetrics } from "@/lib/portfolio";
import { prisma } from "@/lib/prisma";
import { formatTierLabel, hasPremiumAccess, normalizeSubscriptionTier } from "@/lib/tiers";

export async function GET(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!hasPremiumAccess(session.user.tier)) {
    return NextResponse.json({ error: "Premium tier required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const format = searchParams.get("format") || "csv";

  const [transactions, investments] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" }
    }),
    prisma.investment.findMany({
      where: { userId: session.user.id },
      orderBy: { boughtAt: "desc" }
    })
  ]);

  const unresolvedPositions = await Promise.all(
    investments.map(async (investment) => {
      try {
        const quote = await getLiveQuote(investment.symbol);
        const metrics = calculateInvestmentMetrics({ ...investment, livePrice: quote.price });
        return {
          assetName: investment.assetName,
          symbol: investment.symbol,
          quantity: Number(investment.quantity),
          buyPrice: Number(investment.buyPrice),
          livePrice: quote.price,
          currentValue: metrics.currentValue,
          profitLoss: metrics.profitLoss,
          percentageChange: metrics.percentageChange
        };
      } catch {
        return null;
      }
    })
  );

  const positions = unresolvedPositions.filter((position): position is NonNullable<(typeof unresolvedPositions)[number]> => position !== null);

  if (format === "pdf") {
    const pdf = buildReportPdf({
      tier: formatTierLabel(normalizeSubscriptionTier(session.user.tier)),
      transactions: transactions.map((transaction) => ({
        ...transaction,
        amount: Number(transaction.amount)
      })),
      positions
    });

    return new NextResponse(pdf, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="viremont-report.pdf"'
      }
    });
  }

  const csv = buildReportCsv({
    tier: formatTierLabel(normalizeSubscriptionTier(session.user.tier)),
    transactions: transactions.map((transaction) => ({
      ...transaction,
      amount: Number(transaction.amount)
    })),
    positions
  });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="viremont-report.csv"'
    }
  });
}
