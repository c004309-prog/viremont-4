import type Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { FREE_TIER, PRO_TIER, STUDENT_TIER } from "@/lib/tiers";
import { getStripeProPriceId, getStripeServerClient, getStripeStudentPriceId, resolveAppUrl } from "@/lib/stripe";

type StripeBackedUser = {
  id: string;
  email: string;
  name: string | null;
  stripeCustomerId: string | null;
  studentVerified: boolean;
};

export function subscriptionConfersPremiumAccess(status: string | null | undefined) {
  return status === "active" || status === "trialing" || status === "past_due";
}

export function resolvePaidTier({
  status,
  priceId,
  studentVerified
}: {
  status: string | null | undefined;
  priceId: string | null | undefined;
  studentVerified: boolean;
}) {
  if (!subscriptionConfersPremiumAccess(status)) {
    return FREE_TIER;
  }

  const configuredStudentPriceId = process.env.STRIPE_STUDENT_PRICE_ID?.trim();

  if (studentVerified && configuredStudentPriceId && priceId === configuredStudentPriceId) {
    return STUDENT_TIER;
  }

  return PRO_TIER;
}

function extractStripeId(
  value: string | Stripe.Customer | Stripe.Subscription | Stripe.DeletedCustomer | null
) {
  if (!value) {
    return null;
  }

  return typeof value === "string" ? value : value.id;
}

export function formatSubscriptionStatus(status: string | null | undefined) {
  if (!status) {
    return "Not started";
  }

  return status
    .split("_")
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}

export async function ensureStripeCustomerForUser(user: StripeBackedUser) {
  if (user.stripeCustomerId) {
    return user.stripeCustomerId;
  }

  const stripe = getStripeServerClient();
  const existingCustomers = await stripe.customers.list({
    email: user.email,
    limit: 1
  });

  const customer =
    existingCustomers.data[0] ||
    (await stripe.customers.create({
      email: user.email,
      name: user.name ?? undefined,
      metadata: {
        userId: user.id
      }
    }));

  await prisma.user.update({
    where: { id: user.id },
    data: {
      stripeCustomerId: customer.id
    }
  });

  return customer.id;
}

function getCheckoutPriceId(user: StripeBackedUser) {
  if (user.studentVerified) {
    return getStripeStudentPriceId();
  }

  return getStripeProPriceId();
}

export async function createCheckoutRedirect(user: StripeBackedUser, request: Request) {
  const stripe = getStripeServerClient();
  const customerId = await ensureStripeCustomerForUser(user);
  const appUrl = resolveAppUrl(request);
  const checkoutPriceId = getCheckoutPriceId(user);
  const planType = user.studentVerified ? STUDENT_TIER : PRO_TIER;
  const checkoutSession = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    client_reference_id: user.id,
    allow_promotion_codes: true,
    success_url: `${appUrl}/dashboard/billing?checkout=success`,
    cancel_url: `${appUrl}/dashboard/billing?checkout=cancelled`,
    line_items: [
      {
        price: checkoutPriceId,
        quantity: 1
      }
    ],
    metadata: {
      userId: user.id,
      planType
    },
    subscription_data: {
      metadata: {
        userId: user.id,
        planType
      }
    }
  });

  if (!checkoutSession.url) {
    throw new Error("Stripe Checkout session was created without a redirect URL.");
  }

  return checkoutSession.url;
}

export async function createPortalRedirect(customerId: string, request: Request) {
  const stripe = getStripeServerClient();
  const appUrl = resolveAppUrl(request);
  const portalSession = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${appUrl}/dashboard/billing`
  });

  return portalSession.url;
}

async function findUserForStripeSubscription(
  subscription: Stripe.Subscription,
  userIdHint?: string | null
) {
  const customerId = extractStripeId(subscription.customer);

  if (userIdHint) {
    const hintedUser = await prisma.user.findUnique({
      where: { id: userIdHint }
    });

    if (hintedUser) {
      return hintedUser;
    }
  }

  const orClauses = customerId
    ? [{ stripeCustomerId: customerId }, { stripeSubscriptionId: subscription.id }]
    : [{ stripeSubscriptionId: subscription.id }];
  const directMatch = await prisma.user.findFirst({
    where: {
      OR: orClauses
    }
  });

  if (directMatch) {
    return directMatch;
  }

  if (!customerId) {
    return null;
  }

  const stripe = getStripeServerClient();
  const customer = await stripe.customers.retrieve(customerId);

  if (!("deleted" in customer && customer.deleted)) {
    const metadataUserId = customer.metadata.userId;

    if (metadataUserId) {
      const metadataUser = await prisma.user.findUnique({
        where: { id: metadataUserId }
      });

      if (metadataUser) {
        return metadataUser;
      }
    }

    if (customer.email) {
      return prisma.user.findUnique({
        where: { email: customer.email.toLowerCase() }
      });
    }
  }

  return null;
}

export async function syncStripeSubscription(subscription: Stripe.Subscription, userIdHint?: string | null) {
  const user = await findUserForStripeSubscription(subscription, userIdHint);

  if (!user) {
    return null;
  }

  const customerId = extractStripeId(subscription.customer);
  const firstPrice = subscription.items.data[0]?.price?.id ?? null;
  const currentPeriodEndUnix = subscription.items.data.reduce((latestPeriodEnd, item) => {
    return Math.max(latestPeriodEnd, item.current_period_end ?? 0);
  }, 0);
  const nextPeriodEnd = currentPeriodEndUnix ? new Date(currentPeriodEndUnix * 1000) : null;
  const status = subscription.status;

  return prisma.user.update({
    where: { id: user.id },
    data: {
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscription.id,
      stripePriceId: firstPrice,
      subscriptionStatus: status,
      subscriptionCurrentPeriodEnd: nextPeriodEnd,
      subscriptionCancelAtPeriodEnd: subscription.cancel_at_period_end,
      subscriptionTier: resolvePaidTier({
        status,
        priceId: firstPrice,
        studentVerified: user.studentVerified
      })
    }
  });
}

export async function syncStripeCheckoutSession(session: Stripe.Checkout.Session) {
  const subscriptionId = extractStripeId(session.subscription);
  const customerId = extractStripeId(session.customer);
  const userId = session.metadata?.userId ?? session.client_reference_id ?? null;

  if (userId && customerId) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        stripeCustomerId: customerId
      }
    });
  }

  if (!subscriptionId) {
    return null;
  }

  const stripe = getStripeServerClient();
  const subscription = await stripe.subscriptions.retrieve(subscriptionId, {
    expand: ["items.data.price"]
  });

  return syncStripeSubscription(subscription, userId);
}
