export const FREE_TRANSACTION_LIMIT = 10;
export const STUDENT_TRANSACTION_LIMIT = 180;
export const FREE_ANALYTICS_RECENT_LIMIT = 25;
export const STUDENT_ANALYTICS_RECENT_LIMIT = 180;
export const MARKET_CACHE_MINUTES = 15;
export const FREE_ANALYTICS_MONTHS = 3;
export const STUDENT_ANALYTICS_MONTHS = 6;
export const PRO_ANALYTICS_MONTHS = 12;

export const FREE_TIER = "free";
export const STUDENT_TIER = "student";
export const PRO_TIER = "pro";

export type SubscriptionTier = typeof FREE_TIER | typeof STUDENT_TIER | typeof PRO_TIER;

export const TIER_FEATURES: Record<SubscriptionTier, string[]> = {
  free: [
    "Transaction CRUD",
    "Categories and balance tracking",
    "Dashboard and recent analytics"
  ],
  student: [
    "Investment tracker with live market data",
    "Advanced analytics workbench",
    "Extended history and longer reporting windows"
  ],
  pro: [
    "Insights engine and alerting",
    "CSV and PDF exports",
    "Unlimited history and full reporting depth"
  ]
};

export function normalizeSubscriptionTier(tier: string | null | undefined): SubscriptionTier {
  if (!tier) {
    return FREE_TIER;
  }

  const normalizedTier = tier.toLowerCase();

  if (normalizedTier === PRO_TIER) {
    return PRO_TIER;
  }

  if (normalizedTier === STUDENT_TIER) {
    return STUDENT_TIER;
  }

  return FREE_TIER;
}

export function isProTier(tier: string) {
  return normalizeSubscriptionTier(tier) === PRO_TIER;
}

export function isStudentTier(tier: string) {
  return normalizeSubscriptionTier(tier) === STUDENT_TIER;
}

export function hasPremiumAccess(tier: string) {
  const normalizedTier = normalizeSubscriptionTier(tier);
  return normalizedTier === PRO_TIER || normalizedTier === STUDENT_TIER;
}

export function canAccessInvestments(tier: string) {
  return hasPremiumAccess(tier);
}

export function canAccessAdvancedAnalytics(tier: string) {
  return hasPremiumAccess(tier);
}

export function canAccessInsightsEngine(tier: string) {
  return isProTier(tier);
}

export function canAccessExports(tier: string) {
  return isProTier(tier);
}

export function canAccessUnlimitedHistory(tier: string) {
  return isProTier(tier);
}

export function transactionHistoryLimit(tier: string) {
  const normalizedTier = normalizeSubscriptionTier(tier);

  if (normalizedTier === PRO_TIER) {
    return undefined;
  }

  if (normalizedTier === STUDENT_TIER) {
    return STUDENT_TRANSACTION_LIMIT;
  }

  return FREE_TRANSACTION_LIMIT;
}

export function analyticsHistoryLimit(tier: string) {
  const normalizedTier = normalizeSubscriptionTier(tier);

  if (normalizedTier === PRO_TIER) {
    return undefined;
  }

  if (normalizedTier === STUDENT_TIER) {
    return STUDENT_ANALYTICS_RECENT_LIMIT;
  }

  return FREE_ANALYTICS_RECENT_LIMIT;
}

export function analyticsTrendMonths(tier: string) {
  const normalizedTier = normalizeSubscriptionTier(tier);

  if (normalizedTier === PRO_TIER) {
    return PRO_ANALYTICS_MONTHS;
  }

  if (normalizedTier === STUDENT_TIER) {
    return STUDENT_ANALYTICS_MONTHS;
  }

  return FREE_ANALYTICS_MONTHS;
}

export function formatTierLabel(tier: string) {
  const normalizedTier = normalizeSubscriptionTier(tier);

  if (normalizedTier === PRO_TIER) {
    return "Pro";
  }

  if (normalizedTier === STUDENT_TIER) {
    return "Student";
  }

  return "Free";
}
