import { NextResponse } from "next/server";
import { getApiSession } from "@/lib/api-session";
import { resolvePaidTier } from "@/lib/billing";
import { prisma } from "@/lib/prisma";
import { studentConfirmationSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const json = await request.json();
    const payload = studentConfirmationSchema.parse(json);
    const existingUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        subscriptionStatus: true,
        stripePriceId: true
      }
    });

    if (!existingUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const updatedUser = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        isStudentCandidate: payload.isStudent,
        studentVerified: payload.isStudent,
        subscriptionTier: resolvePaidTier({
          status: existingUser.subscriptionStatus,
          priceId: existingUser.stripePriceId,
          studentVerified: payload.isStudent
        })
      },
      select: {
        subscriptionTier: true,
        studentVerified: true,
        isStudentCandidate: true
      }
    });

    return NextResponse.json({
      success: true,
      subscriptionTier: updatedUser.subscriptionTier,
      studentVerified: updatedUser.studentVerified,
      isStudentCandidate: updatedUser.isStudentCandidate
    });
  } catch {
    return NextResponse.json({ error: "Invalid student confirmation payload." }, { status: 400 });
  }
}
