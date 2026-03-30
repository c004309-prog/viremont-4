import { format, startOfMonth, subMonths } from "date-fns";

export const DEFAULT_CATEGORIES = [
  "Housing",
  "Utilities",
  "Groceries",
  "Dining",
  "Transport",
  "Travel",
  "Healthcare",
  "Insurance",
  "Salary",
  "Freelance",
  "Investing",
  "Education",
  "Subscriptions",
  "Entertainment",
  "Savings",
  "Other"
] as const;

export type AnalyticsTransaction = {
  id?: string;
  amount: number;
  category: string;
  description?: string | null;
  occurredAt: Date | string;
  type: string;
};

export function toTransactionAmount(value: number | string | { toString(): string }) {
  return Number(value);
}

export function toIsoDateInput(value: Date | string) {
  return format(new Date(value), "yyyy-MM-dd");
}

export function buildBalance(transactions: AnalyticsTransaction[]) {
  return transactions.reduce((sum, transaction) => {
    const amount = toTransactionAmount(transaction.amount);
    return transaction.type === "INCOME" ? sum + amount : sum - amount;
  }, 0);
}

export function uniqueCategories(transactions: AnalyticsTransaction[]) {
  return Array.from(
    new Set(
      [...DEFAULT_CATEGORIES, ...transactions.map((transaction) => transaction.category.trim()).filter(Boolean)].sort((left, right) =>
        left.localeCompare(right)
      )
    )
  );
}

export function buildCategoryBreakdown(transactions: AnalyticsTransaction[]) {
  const categoryTotals = new Map<string, { total: number; count: number }>();

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") {
      continue;
    }

    const key = transaction.category || "Other";
    const current = categoryTotals.get(key) || { total: 0, count: 0 };
    current.total += toTransactionAmount(transaction.amount);
    current.count += 1;
    categoryTotals.set(key, current);
  }

  return Array.from(categoryTotals.entries())
    .map(([category, stats]) => ({
      category,
      total: stats.total,
      count: stats.count
    }))
    .sort((left, right) => right.total - left.total);
}

export function buildMonthlyTrend(transactions: AnalyticsTransaction[], months = 6) {
  const buckets = new Map<string, { label: string; income: number; expenses: number; net: number }>();

  for (let index = months - 1; index >= 0; index -= 1) {
    const month = startOfMonth(subMonths(new Date(), index));
    const key = format(month, "yyyy-MM");
    buckets.set(key, {
      label: format(month, "MMM"),
      income: 0,
      expenses: 0,
      net: 0
    });
  }

  for (const transaction of transactions) {
    const monthKey = format(startOfMonth(new Date(transaction.occurredAt)), "yyyy-MM");
    const bucket = buckets.get(monthKey);

    if (!bucket) {
      continue;
    }

    const amount = toTransactionAmount(transaction.amount);
    if (transaction.type === "INCOME") {
      bucket.income += amount;
      bucket.net += amount;
    } else {
      bucket.expenses += amount;
      bucket.net -= amount;
    }
  }

  return Array.from(buckets.values());
}

export function buildBasicAnalytics(transactions: AnalyticsTransaction[]) {
  const income = transactions
    .filter((transaction) => transaction.type === "INCOME")
    .reduce((sum, transaction) => sum + toTransactionAmount(transaction.amount), 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === "EXPENSE")
    .reduce((sum, transaction) => sum + toTransactionAmount(transaction.amount), 0);
  const categoryBreakdown = buildCategoryBreakdown(transactions);
  const topCategory = categoryBreakdown[0];
  const averageExpense =
    categoryBreakdown.length === 0
      ? 0
      : expenses / Math.max(1, transactions.filter((transaction) => transaction.type === "EXPENSE").length);

  return {
    income,
    expenses,
    balance: buildBalance(transactions),
    transactionCount: transactions.length,
    topCategory,
    averageExpense
  };
}

export function buildInsights(transactions: AnalyticsTransaction[]) {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === "EXPENSE");
  const insights: Array<{ title: string; detail: string; severity: "info" | "alert" | "positive" }> = [];

  const categoryBreakdown = buildCategoryBreakdown(transactions);
  if (categoryBreakdown[0]) {
    insights.push({
      title: "Top spending category",
      detail: `${categoryBreakdown[0].category} is currently the largest expense bucket at ${categoryBreakdown[0].count} entries.`,
      severity: "info"
    });
  }

  const largestExpense = expenseTransactions
    .map((transaction) => ({
      ...transaction,
      amount: toTransactionAmount(transaction.amount)
    }))
    .sort((left, right) => right.amount - left.amount)[0];

  if (largestExpense) {
    insights.push({
      title: "Largest outgoing transaction",
      detail: `${largestExpense.category} contains the largest single expense at ${largestExpense.amount.toFixed(2)}.`,
      severity: largestExpense.amount > 1000 ? "alert" : "info"
    });
  }

  const recentExpenses = expenseTransactions.slice(0, 5).reduce((sum, transaction) => sum + toTransactionAmount(transaction.amount), 0);
  const previousExpenses = expenseTransactions.slice(5, 10).reduce((sum, transaction) => sum + toTransactionAmount(transaction.amount), 0);

  if (recentExpenses > previousExpenses * 1.35 && previousExpenses > 0) {
    insights.push({
      title: "Recent spend acceleration",
      detail: "Your most recent expense window is materially above the previous window. Review upcoming cash pressure.",
      severity: "alert"
    });
  } else if (recentExpenses > 0 && recentExpenses < previousExpenses) {
    insights.push({
      title: "Spending trend improving",
      detail: "Recent expenses are running below the previous comparison window.",
      severity: "positive"
    });
  }

  return insights;
}
