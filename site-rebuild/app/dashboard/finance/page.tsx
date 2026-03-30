import { TransactionLedger } from "@/components/finance/transaction-ledger";
import { TransactionForm } from "@/components/forms/transaction-form";
import { Card } from "@/components/ui/card";
import { buildBalance, buildBasicAnalytics, buildCategoryBreakdown, uniqueCategories } from "@/lib/finance";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { FREE_TRANSACTION_LIMIT, STUDENT_TRANSACTION_LIMIT, isProTier, isStudentTier, transactionHistoryLimit } from "@/lib/tiers";
import { currency } from "@/lib/utils";

export default async function FinancePage() {
  const session = await requireSession();
  const limit = transactionHistoryLimit(session.user.tier);
  const studentTier = isStudentTier(session.user.tier);
  const proTier = isProTier(session.user.tier);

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
      <section className="grid gap-6 xl:grid-cols-[1fr_0.85fr]">
        <Card className="space-y-5 border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))]">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-gold">Ledger command</p>
            <h2 className="text-4xl font-semibold leading-[0.98] text-white">Cash movement should read like a controlled system.</h2>
            <p className="max-w-3xl text-base leading-8 text-slate-300">
              Transactions, category control, balance calculation, and recent analytics remain available without upgrade friction. This is the operational core.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Ledger balance</p>
              <p className="mt-3 text-3xl font-semibold text-white">{currency(fullLedgerBalance)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Income</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-300">{currency(analytics.income)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">Expenses</p>
              <p className="mt-3 text-3xl font-semibold text-rose-300">{currency(analytics.expenses)}</p>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">History window</p>
              <p className="mt-3 text-3xl font-semibold text-white">{proTier ? "Full" : studentTier ? "Extended" : "Recent"}</p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Entry console</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Add transaction</h2>
            <p className="mt-2 text-sm leading-7 text-slate-400">
              Record income and expense events with reusable categories. This stays inside the free finance layer.
            </p>
          </div>
          <TransactionForm categories={categories} />
        </Card>
      </section>

      <section className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <Card className="space-y-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Category distribution</p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Recent spend mix</h2>
          </div>
          <div className="space-y-3">
            {breakdown.length === 0 ? (
              <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
                Add expense data to populate category review.
              </div>
            ) : (
              breakdown.map((entry) => (
                <div key={entry.category} className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-white">{entry.category}</p>
                    <p className="text-sm text-slate-300">{currency(entry.total)}</p>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{entry.count} entries in the visible review window.</p>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Ledger review</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Transaction history</h2>
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-400">
              {proTier
                ? "Pro review window is unrestricted."
                : studentTier
                  ? `Student review shows the latest ${STUDENT_TRANSACTION_LIMIT} records.`
                  : `Free review shows the latest ${FREE_TRANSACTION_LIMIT} records.`}
            </div>
          </div>
          {plainTransactions.length === 0 ? (
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-8 text-sm leading-7 text-slate-400">
              No transactions recorded yet. Add the first entry to start the ledger.
            </div>
          ) : (
            <TransactionLedger transactions={plainTransactions} categories={categories} />
          )}
        </Card>
      </section>
    </div>
  );
}
