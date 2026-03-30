import { endOfDay, format, startOfDay, startOfMonth, subDays, subMonths } from "date-fns";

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

type PeriodMetrics = {
  income: number;
  expenses: number;
  net: number;
  transactionCount: number;
};

const RECURRING_FALLBACK_CATEGORIES = new Set(["Housing", "Utilities", "Insurance", "Education", "Subscriptions", "Healthcare"]);

export function toTransactionAmount(value: number | string | { toString(): string }) {
  return Number(value);
}

export function toIsoDateInput(value: Date | string) {
  return format(new Date(value), "yyyy-MM-dd");
}

function toDate(value: Date | string) {
  return value instanceof Date ? value : new Date(value);
}

function safePercentChange(current: number, previous: number) {
  if (previous === 0) {
    return current === 0 ? 0 : null;
  }

  return ((current - previous) / Math.abs(previous)) * 100;
}

function buildPeriodMetrics(transactions: AnalyticsTransaction[], start: Date, end: Date) {
  return transactions.reduce<PeriodMetrics>(
    (summary, transaction) => {
      const occurredAt = toDate(transaction.occurredAt);

      if (occurredAt < start || occurredAt > end) {
        return summary;
      }

      const amount = toTransactionAmount(transaction.amount);
      summary.transactionCount += 1;

      if (transaction.type === "INCOME") {
        summary.income += amount;
        summary.net += amount;
      } else {
        summary.expenses += amount;
        summary.net -= amount;
      }

      return summary;
    },
    { income: 0, expenses: 0, net: 0, transactionCount: 0 }
  );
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
    const monthKey = format(startOfMonth(toDate(transaction.occurredAt)), "yyyy-MM");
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

export function buildPeriodComparison(transactions: AnalyticsTransaction[], days = 30) {
  const currentEnd = endOfDay(new Date());
  const currentStart = startOfDay(subDays(currentEnd, days - 1));
  const previousEnd = endOfDay(subDays(currentStart, 1));
  const previousStart = startOfDay(subDays(previousEnd, days - 1));

  const current = buildPeriodMetrics(transactions, currentStart, currentEnd);
  const previous = buildPeriodMetrics(transactions, previousStart, previousEnd);

  return {
    days,
    current,
    previous,
    delta: {
      income: current.income - previous.income,
      expenses: current.expenses - previous.expenses,
      net: current.net - previous.net,
      transactionCount: current.transactionCount - previous.transactionCount
    },
    change: {
      income: safePercentChange(current.income, previous.income),
      expenses: safePercentChange(current.expenses, previous.expenses),
      net: safePercentChange(current.net, previous.net),
      transactionCount: safePercentChange(current.transactionCount, previous.transactionCount)
    }
  };
}

export function buildCashflowHealth(transactions: AnalyticsTransaction[], months = 6) {
  const monthlyTrend = buildMonthlyTrend(transactions, months);
  const monthCount = Math.max(1, monthlyTrend.length);
  const averageIncome = monthlyTrend.reduce((sum, bucket) => sum + bucket.income, 0) / monthCount;
  const averageExpenses = monthlyTrend.reduce((sum, bucket) => sum + bucket.expenses, 0) / monthCount;
  const averageNet = monthlyTrend.reduce((sum, bucket) => sum + bucket.net, 0) / monthCount;
  const balance = buildBalance(transactions);
  const savingsRate = averageIncome > 0 ? (averageNet / averageIncome) * 100 : null;
  const expenseRatio = averageIncome > 0 ? (averageExpenses / averageIncome) * 100 : null;
  const runwayMonths = averageExpenses > 0 && balance > 0 ? balance / averageExpenses : null;

  return {
    averageIncome,
    averageExpenses,
    averageNet,
    balance,
    savingsRate,
    expenseRatio,
    runwayMonths
  };
}

export function buildRecurringExpenseCandidates(transactions: AnalyticsTransaction[]) {
  const grouped = new Map<
    string,
    {
      label: string;
      category: string;
      totalAmount: number;
      occurrences: number;
      amounts: number[];
      dates: Date[];
      distinctMonths: Set<string>;
    }
  >();

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") {
      continue;
    }

    const description = transaction.description?.trim();
    const fallbackCategory = RECURRING_FALLBACK_CATEGORIES.has(transaction.category) ? transaction.category : "";
    const label = description || fallbackCategory;

    if (!label) {
      continue;
    }

    const key = `${transaction.category.toLowerCase()}::${label.toLowerCase()}`;
    const current =
      grouped.get(key) || {
        label,
        category: transaction.category,
        totalAmount: 0,
        occurrences: 0,
        amounts: [],
        dates: [],
        distinctMonths: new Set<string>()
      };

    const amount = toTransactionAmount(transaction.amount);
    const occurredAt = toDate(transaction.occurredAt);
    current.totalAmount += amount;
    current.occurrences += 1;
    current.amounts.push(amount);
    current.dates.push(occurredAt);
    current.distinctMonths.add(format(startOfMonth(occurredAt), "yyyy-MM"));
    grouped.set(key, current);
  }

  return Array.from(grouped.values())
    .filter((candidate) => candidate.occurrences >= 2 && candidate.distinctMonths.size >= 2)
    .map((candidate) => {
      const dates = candidate.dates.sort((left, right) => left.getTime() - right.getTime());
      const cadenceDays =
        dates.length >= 2
          ? dates.slice(1).reduce((sum, date, index) => sum + Math.abs(date.getTime() - dates[index].getTime()) / 86400000, 0) /
            (dates.length - 1)
          : null;

      return {
        label: candidate.label,
        category: candidate.category,
        totalAmount: candidate.totalAmount,
        averageAmount: candidate.totalAmount / candidate.occurrences,
        occurrences: candidate.occurrences,
        distinctMonths: candidate.distinctMonths.size,
        cadenceDays,
        lastOccurredAt: dates[dates.length - 1]
      };
    })
    .sort((left, right) => {
      if (right.occurrences !== left.occurrences) {
        return right.occurrences - left.occurrences;
      }

      return right.totalAmount - left.totalAmount;
    });
}

export function buildCategoryMomentum(transactions: AnalyticsTransaction[], days = 30) {
  const currentEnd = endOfDay(new Date());
  const currentStart = startOfDay(subDays(currentEnd, days - 1));
  const previousEnd = endOfDay(subDays(currentStart, 1));
  const previousStart = startOfDay(subDays(previousEnd, days - 1));

  const currentTotals = new Map<string, number>();
  const previousTotals = new Map<string, number>();

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") {
      continue;
    }

    const occurredAt = toDate(transaction.occurredAt);
    const amount = toTransactionAmount(transaction.amount);
    const category = transaction.category || "Other";

    if (occurredAt >= currentStart && occurredAt <= currentEnd) {
      currentTotals.set(category, (currentTotals.get(category) || 0) + amount);
    } else if (occurredAt >= previousStart && occurredAt <= previousEnd) {
      previousTotals.set(category, (previousTotals.get(category) || 0) + amount);
    }
  }

  return Array.from(new Set([...currentTotals.keys(), ...previousTotals.keys()]))
    .map((category) => {
      const current = currentTotals.get(category) || 0;
      const previous = previousTotals.get(category) || 0;
      const delta = current - previous;

      return {
        category,
        current,
        previous,
        delta,
        change: safePercentChange(current, previous)
      };
    })
    .filter((entry) => entry.current > 0 || entry.previous > 0)
    .sort((left, right) => Math.abs(right.delta) - Math.abs(left.delta));
}

export function buildInsights(transactions: AnalyticsTransaction[]) {
  const expenseTransactions = transactions.filter((transaction) => transaction.type === "EXPENSE");
  const insights: Array<{ title: string; detail: string; severity: "info" | "alert" | "positive" }> = [];

  const categoryBreakdown = buildCategoryBreakdown(transactions);
  const topCategory = categoryBreakdown[0];

  if (topCategory) {
    const totalExpenses = expenseTransactions.reduce((sum, transaction) => sum + toTransactionAmount(transaction.amount), 0);
    const share = totalExpenses > 0 ? (topCategory.total / totalExpenses) * 100 : 0;
    insights.push({
      title: "Top spending concentration",
      detail: `${topCategory.category} is the largest expense bucket and currently represents ${share.toFixed(1)}% of outgoing spend.`,
      severity: share >= 35 ? "alert" : "info"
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

  const periodComparison = buildPeriodComparison(transactions, 30);
  if (periodComparison.previous.expenses > 0 && periodComparison.current.expenses > periodComparison.previous.expenses * 1.2) {
    insights.push({
      title: "Expense acceleration",
      detail: "The latest 30-day expense window is materially above the previous 30-day period. Review near-term cash pressure.",
      severity: "alert"
    });
  } else if (periodComparison.current.expenses > 0 && periodComparison.current.expenses < periodComparison.previous.expenses) {
    insights.push({
      title: "Expense control improving",
      detail: "The latest 30-day expense window is running below the prior period.",
      severity: "positive"
    });
  }

  const cashflowHealth = buildCashflowHealth(transactions);
  if (cashflowHealth.savingsRate !== null && cashflowHealth.savingsRate >= 20) {
    insights.push({
      title: "Savings rate holding up",
      detail: `Average net retention is running at ${cashflowHealth.savingsRate.toFixed(1)}% of average income.`,
      severity: "positive"
    });
  } else if (cashflowHealth.savingsRate !== null && cashflowHealth.savingsRate < 0) {
    insights.push({
      title: "Average cash burn",
      detail: "The current trend shows expenses running above income on an average-month basis.",
      severity: "alert"
    });
  }

  if (cashflowHealth.runwayMonths !== null && cashflowHealth.runwayMonths < 3) {
    insights.push({
      title: "Limited cash runway",
      detail: `At the current average burn rate, cash coverage is roughly ${cashflowHealth.runwayMonths.toFixed(1)} months.`,
      severity: "alert"
    });
  }

  const recurringCandidates = buildRecurringExpenseCandidates(transactions);
  if (recurringCandidates.length > 0) {
    insights.push({
      title: "Recurring obligations detected",
      detail: `${recurringCandidates.length} recurring payment candidates were detected from repeated expenses across multiple months.`,
      severity: "info"
    });
  }

  return insights.slice(0, 6);
}
