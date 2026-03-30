import { NextResponse } from "next/server";
import { createPortalRedirect, ensureStripeCustomerForUser } from "@/lib/billing";
import { getApiSession } from "@/lib/api-session";
import { prisma } from "@/lib/prisma";
import { isStripeBillingConfigured } from "@/lib/stripe";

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

  const customerId = await ensureStripeCustomerForUser(user);
  const portalUrl = await createPortalRedirect(customerId, request);

  return NextResponse.redirect(portalUrl, { status: 303 });
}
