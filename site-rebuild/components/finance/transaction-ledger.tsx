"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_CATEGORIES, toIsoDateInput } from "@/lib/finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

type TransactionLedgerItem = {
  id: string;
  amount: number;
  category: string;
  description: string | null;
  occurredAt: string;
  type: string;
};

export function TransactionLedger({
  transactions,
  categories
}: {
  transactions: TransactionLedgerItem[];
  categories: string[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [form, setForm] = useState({
    amount: "",
    category: "",
    description: "",
    occurredAt: "",
    type: "EXPENSE"
  });

  const categoryOptions = useMemo(() => Array.from(new Set([...DEFAULT_CATEGORIES, ...categories])).sort((left, right) => left.localeCompare(right)), [categories]);

  function beginEdit(transaction: TransactionLedgerItem) {
    setEditingId(transaction.id);
    setError(null);
    setForm({
      amount: String(transaction.amount),
      category: transaction.category,
      description: transaction.description || "",
      occurredAt: toIsoDateInput(transaction.occurredAt),
      type: transaction.type
    });
  }

  async function saveTransaction(transactionId: string) {
    setError(null);
    setBusyId(transactionId);

    const response = await fetch(`/api/finance/transactions/${transactionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error || "Unable to update transaction.");
      setBusyId(null);
      return;
    }

    setEditingId(null);
    setBusyId(null);
    router.refresh();
  }

  async function deleteTransaction(transactionId: string) {
    if (!window.confirm("Delete this transaction?")) {
      return;
    }

    setError(null);
    setBusyId(transactionId);

    const response = await fetch(`/api/finance/transactions/${transactionId}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error || "Unable to delete transaction.");
      setBusyId(null);
      return;
    }

    setBusyId(null);
    if (editingId === transactionId) {
      setEditingId(null);
    }
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction) => (
        <div key={transaction.id} className="rounded-lg border border-white/10 bg-white/[0.03] px-5 py-4">
          <div className="grid gap-3 md:grid-cols-[1fr_auto_auto_auto] md:items-center">
            <div>
              <p className="text-base font-semibold text-white">{transaction.category}</p>
              <p className="mt-1 text-sm text-slate-400">
                {transaction.description || "No description"} | {new Date(transaction.occurredAt).toLocaleDateString()}
              </p>
            </div>
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">{transaction.type}</p>
            <p className={transaction.type === "INCOME" ? "text-base font-semibold text-emerald-300" : "text-base font-semibold text-rose-300"}>
              {transaction.type === "INCOME" ? "+" : "-"}${transaction.amount.toFixed(2)}
            </p>
            <div className="flex gap-2">
              <Button type="button" variant="secondary" className="px-3 py-2 text-xs" onClick={() => beginEdit(transaction)}>
                Edit
              </Button>
              <Button type="button" variant="ghost" className="px-3 py-2 text-xs" onClick={() => void deleteTransaction(transaction.id)} disabled={busyId === transaction.id}>
                Delete
              </Button>
            </div>
          </div>

          {editingId === transaction.id ? (
            <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Amount</label>
                <Input value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Type</label>
                <Select value={form.type} onChange={(event) => setForm((current) => ({ ...current, type: event.target.value }))}>
                  <option value="EXPENSE">Expense</option>
                  <option value="INCOME">Income</option>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Category</label>
                <Input list={`categories-${transaction.id}`} value={form.category} onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))} />
                <datalist id={`categories-${transaction.id}`}>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Date</label>
                <Input type="date" value={form.occurredAt} onChange={(event) => setForm((current) => ({ ...current, occurredAt: event.target.value }))} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Description</label>
                <Input value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
              </div>
              {error ? <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 md:col-span-2">{error}</p> : null}
              <div className="flex gap-3 md:col-span-2">
                <Button type="button" onClick={() => void saveTransaction(transaction.id)} disabled={busyId === transaction.id}>
                  {busyId === transaction.id ? "Saving..." : "Save changes"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setEditingId(null)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}
