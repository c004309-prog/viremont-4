import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { buildBasicAnalytics, buildCategoryBreakdown, buildMonthlyTrend } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { analyticsHistoryLimit, normalizeSubscriptionTier } from "@/lib/tiers";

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

  return NextResponse.json({
    tier: normalizeSubscriptionTier(session.user.tier),
    summary: buildBasicAnalytics(plainTransactions),
    categoryBreakdown: buildCategoryBreakdown(plainTransactions),
    monthlyTrend: buildMonthlyTrend(plainTransactions, typeof limit === "number" ? 3 : 6)
  });
}
