import { NextResponse } from "next/server";
import { transactionHistoryLimit } from "@/lib/tiers";
import { prisma } from "@/lib/prisma";
import { getApiSession } from "@/lib/api-session";
import { transactionSchema } from "@/lib/validations";

export async function GET() {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const limit = transactionHistoryLimit(session.user.tier);
  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    orderBy: { occurredAt: "desc" },
    ...(typeof limit === "number" ? { take: limit } : {})
  });

  return NextResponse.json({ transactions });
}

export async function POST(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const json = await request.json();
    const payload = transactionSchema.parse(json);

    const transaction = await prisma.transaction.create({
      data: {
        userId: session.user.id,
        amount: payload.amount,
        type: payload.type,
        category: payload.category,
        description: payload.description,
        occurredAt: new Date(payload.occurredAt)
      }
    });

    return NextResponse.json({ transaction }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid transaction payload." }, { status: 400 });
  }
}
