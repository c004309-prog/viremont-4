export const FREE_TRANSACTION_LIMIT = 10;
export const FREE_ANALYTICS_RECENT_LIMIT = 25;
export const MARKET_CACHE_MINUTES = 15;
export const FREE_TIER = "free";
export const STUDENT_TIER = "student";
export const PRO_TIER = "pro";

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

export function normalizeSubscriptionTier(tier: string | null | undefined) {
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

export function transactionHistoryLimit(tier: string) {
  return hasPremiumAccess(tier) ? undefined : FREE_TRANSACTION_LIMIT;
}

export function analyticsHistoryLimit(tier: string) {
  return hasPremiumAccess(tier) ? undefined : FREE_ANALYTICS_RECENT_LIMIT;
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
