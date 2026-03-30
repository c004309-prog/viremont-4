import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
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
import { prisma } from "@/lib/prisma";
import {
  analyticsHistoryLimit,
  analyticsTrendMonths,
  canAccessAdvancedAnalytics,
  canAccessInsightsEngine,
  normalizeSubscriptionTier
} from "@/lib/tiers";

export async function GET() {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const limit = analyticsHistoryLimit(session.user.tier);
  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    orderBy: { occurredAt: "desc" },
    ...(typeof limit === "number" ? { take: limit } : {})
  });

  const plainTransactions = transactions.map((transaction) => ({
    amount: Number(transaction.amount),
    category: transaction.category,
    description: transaction.description,
    occurredAt: transaction.occurredAt,
    type: transaction.type
  }));
  const advancedAnalytics = canAccessAdvancedAnalytics(session.user.tier);
  const insightsEngine = canAccessInsightsEngine(session.user.tier);
  const trendMonths = analyticsTrendMonths(session.user.tier);

  return NextResponse.json({
    tier: normalizeSubscriptionTier(session.user.tier),
    advancedAnalytics,
    insightsEngine,
    summary: buildBasicAnalytics(plainTransactions),
    categoryBreakdown: buildCategoryBreakdown(plainTransactions),
    monthlyTrend: buildMonthlyTrend(plainTransactions, trendMonths),
    periodComparison: advancedAnalytics ? buildPeriodComparison(plainTransactions, 30) : null,
    cashflowHealth: advancedAnalytics ? buildCashflowHealth(plainTransactions, trendMonths) : null,
    recurringCandidates: advancedAnalytics ? buildRecurringExpenseCandidates(plainTransactions).slice(0, 5) : [],
    categoryMomentum: advancedAnalytics ? buildCategoryMomentum(plainTransactions, 30).slice(0, 5) : [],
    insights: insightsEngine ? buildInsights(plainTransactions) : []
  });
}
