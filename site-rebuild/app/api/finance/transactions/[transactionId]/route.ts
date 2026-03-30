import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { prisma } from "@/lib/prisma";
import { transactionSchema } from "@/lib/validations";

export async function PATCH(request: Request, { params }: { params: { transactionId: string } }) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const json = await request.json();
    const payload = transactionSchema.parse(json);

    const existing = await prisma.transaction.findFirst({
      where: { id: params.transactionId, userId: session.user.id }
    });

    if (!existing) {
      return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
    }

    const transaction = await prisma.transaction.update({
      where: { id: existing.id },
      data: {
        amount: payload.amount,
        type: payload.type,
        category: payload.category,
        description: payload.description,
        occurredAt: new Date(payload.occurredAt)
      }
    });

    return NextResponse.json({ transaction });
  } catch {
    return NextResponse.json({ error: "Invalid transaction payload." }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: { params: { transactionId: string } }) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const existing = await prisma.transaction.findFirst({
    where: { id: params.transactionId, userId: session.user.id }
  });

  if (!existing) {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }

  await prisma.transaction.delete({
    where: { id: existing.id }
  });

  return NextResponse.json({ success: true });
}
