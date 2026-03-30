import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { getLiveQuote } from "@/lib/market-data";
import { canAccessInvestments } from "@/lib/tiers";

export async function GET(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!canAccessInvestments(session.user.tier)) {
    return NextResponse.json({ error: "Student or Pro tier required." }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol");

  if (!symbol) {
    return NextResponse.json({ error: "Missing symbol." }, { status: 400 });
  }

  try {
    const quote = await getLiveQuote(symbol);
    return NextResponse.json({ quote });
  } catch {
    return NextResponse.json({ error: "Unable to fetch market quote." }, { status: 502 });
  }
}
