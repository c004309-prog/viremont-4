import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { buildInsights } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { canAccessInsightsEngine } from "@/lib/tiers";

export async function GET() {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessInsightsEngine(session.user.tier)) {
    return NextResponse.json({ error: "Pro tier required." }, { status: 403 });
  }

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    orderBy: { occurredAt: "desc" }
  });

  return NextResponse.json({
    insights: buildInsights(
      transactions.map((transaction) => ({
        amount: Number(transaction.amount),
        category: transaction.category,
        description: transaction.description,
        occurredAt: transaction.occurredAt,
        type: transaction.type
      }))
    )
  });
}
