import Stripe from "stripe";

let stripeClient: Stripe | null = null;

function readRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not configured.`);
  }

  return value;
}

export function isStripeBillingConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRO_PRICE_ID);
}

export function isStripeStudentPricingConfigured() {
  return Boolean(process.env.STRIPE_STUDENT_PRICE_ID);
}

export function isStripeWebhookConfigured() {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET);
}

export function getStripeServerClient() {
  if (!stripeClient) {
    stripeClient = new Stripe(readRequiredEnv("STRIPE_SECRET_KEY"));
  }

  return stripeClient;
}

export function getStripeProPriceId() {
  return readRequiredEnv("STRIPE_PRO_PRICE_ID");
}

export function getStripeStudentPriceId() {
  return readRequiredEnv("STRIPE_STUDENT_PRICE_ID");
}

export function getStripeWebhookSecret() {
  return readRequiredEnv("STRIPE_WEBHOOK_SECRET");
}

export function resolveAppUrl(request?: Request) {
  const configuredUrl = process.env.NEXTAUTH_URL?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }

  if (request) {
    return new URL(request.url).origin;
  }

  throw new Error("Unable to determine the application URL. Set NEXTAUTH_URL.");
}
