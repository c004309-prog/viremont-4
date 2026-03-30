import { NextResponse } from "next/server";
import { createCheckoutRedirect } from "@/lib/billing";
import { getApiSession } from "@/lib/api-session";
import { prisma } from "@/lib/prisma";
import { isStripeBillingConfigured, isStripeStudentPricingConfigured } from "@/lib/stripe";

export async function POST(request: Request) {
  const session = await getApiSession();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isStripeBillingConfigured()) {
    return NextResponse.json(
      {
        error: "Stripe billing is not configured. Add STRIPE_SECRET_KEY and STRIPE_PRO_PRICE_ID."
      },
      { status: 500 }
    );
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      stripeCustomerId: true,
      studentVerified: true
    }
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (user.studentVerified && !isStripeStudentPricingConfigured()) {
    return NextResponse.json(
      {
        error: "Student pricing is not configured. Add STRIPE_STUDENT_PRICE_ID."
      },
      { status: 500 }
    );
  }

  const checkoutUrl = await createCheckoutRedirect(user, request);

  return NextResponse.redirect(checkoutUrl, { status: 303 });
}
