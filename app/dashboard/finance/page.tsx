import { TransactionLedger } from "@/components/finance/transaction-ledger";
import { TransactionForm } from "@/components/forms/transaction-form";
import { Card } from "@/components/ui/card";
import { buildBalance, buildBasicAnalytics, buildCategoryBreakdown, uniqueCategories } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { FREE_TRANSACTION_LIMIT, transactionHistoryLimit } from "@/lib/tiers";
import { currency } from "@/lib/utils";

export default async function FinancePage() {
  const session = await requireSession();
  const limit = transactionHistoryLimit(session.user.tier);

  const [allTransactions, transactions] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" }
    }),
    prisma.transaction.findMany({
      where: { userId: session.user.id },
      orderBy: { occurredAt: "desc" },
      ...(typeof limit === "number" ? { take: limit } : {})
    })
  ]);

  const plainTransactions = transactions.map((transaction) => ({
    id: transaction.id,
    amount: Number(transaction.amount),
    category: transaction.category,
    description: transaction.description,
    occurredAt: transaction.occurredAt.toISOString(),
    type: transaction.type
  }));

  const allPlainTransactions = allTransactions.map((transaction) => ({
    amount: Number(transaction.amount),
    category: transaction.category,
    description: transaction.description,
    occurredAt: transaction.occurredAt,
    type: transaction.type
  }));

  const categories = uniqueCategories(allPlainTransactions);
  const analytics = buildBasicAnalytics(plainTransactions);
  const breakdown = buildCategoryBreakdown(plainTransactions).slice(0, 4);
  const fullLedgerBalance = buildBalance(allPlainTransactions);

  return (
    <div className="space-y-6">
      <section className="grid gap-6 xl:grid-cols-[1fr_0.8fr]">
        <Card className="space-y-5 border-gold/20 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_50%,rgba(255,255,255,0.02)_100%)]">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.26em] text-gold">Finance</p>
            <h2 className="text-4xl font-semibold text-white">Cash flow should read like a control system, not a paper trail.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">Transactions, balance calculation, categories, and recent analytics stay fully usable on the free tier.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Current balance</p>
              <p className="mt-3 text-3xl font-semibold text-white">{currency(fullLedgerBalance)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent income</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-300">{currency(analytics.income)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Recent expenses</p>
              <p className="mt-3 text-3xl font-semibold text-rose-300">{currency(analytics.expenses)}</p>
            </div>
            <div className="rounded-[24px] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-500">History mode</p>
              <p className="mt-3 text-3xl font-semibold text-white">{typeof limit === "number" ? "Limited" : "Unlimited"}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Manual entry</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Add transaction</h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">Capture income and expense events with reusable categories. This remains core free functionality.</p>
          </div>
          <TransactionForm categories={categories} />
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Categories</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Recent spending mix</h2>
          </div>
          <div className="space-y-3">
            {breakdown.length === 0 ? (
              <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400">Add expense data to unlock category analysis.</div>
            ) : (
              breakdown.map((entry) => (
                <div key={entry.category} className="rounded-[24px] border border-white/10 bg-black/20 px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="font-semibold text-white">{entry.category}</p>
                    <p className="text-sm text-slate-300">{currency(entry.total)}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{entry.count} expense entries in the current visible window.</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Ledger</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Transaction history</h2>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-slate-300">
              {typeof limit === "number" ? `Free tier shows the most recent ${FREE_TRANSACTION_LIMIT} records.` : "Pro unlocks unlimited history."}
            </div>
          </div>
          {plainTransactions.length === 0 ? (
            <div className="rounded-[24px] border border-white/10 bg-black/20 px-5 py-8 text-sm text-slate-400">
              No transactions recorded yet. Add your first one to make the dashboard useful.
            </div>
          ) : (
            <TransactionLedger transactions={plainTransactions} categories={categories} />
          )}
        </Card>
      </section>
    </div>
  );
}
