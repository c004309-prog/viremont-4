import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { DEFAULT_CATEGORIES } from "@/lib/finance";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const categories = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    select: { category: true }
  });

  return NextResponse.json({
    categories: Array.from(new Set([...DEFAULT_CATEGORIES, ...categories.map((entry) => entry.category)])).sort((left, right) =>
      left.localeCompare(right)
    )
  });
}
