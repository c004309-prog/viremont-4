import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { prisma } from "@/lib/prisma";
import { canAccessInvestments } from "@/lib/tiers";
import { investmentSchema } from "@/lib/validations";

export async function GET() {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessInvestments(session.user.tier)) {
    return NextResponse.json({ error: "Student or Pro tier required." }, { status: 403 });
  }

  const investments = await prisma.investment.findMany({
    where: { userId: session.user.id },
    orderBy: { boughtAt: "desc" }
  });

  return NextResponse.json({ investments });
}

export async function POST(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessInvestments(session.user.tier)) {
    return NextResponse.json({ error: "Student or Pro tier required." }, { status: 403 });
  }

  try {
    const json = await request.json();
    const payload = investmentSchema.parse(json);

    const investment = await prisma.investment.create({
      data: {
        userId: session.user.id,
        assetName: payload.assetName,
        symbol: payload.symbol.toUpperCase(),
        quantity: payload.quantity,
        buyPrice: payload.buyPrice,
        boughtAt: new Date(payload.boughtAt)
      }
    });

    return NextResponse.json({ investment }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid investment payload." }, { status: 400 });
  }
}
