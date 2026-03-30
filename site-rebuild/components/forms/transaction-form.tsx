"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DEFAULT_CATEGORIES } from "@/lib/finance";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

export function TransactionForm({ categories = Array.from(DEFAULT_CATEGORIES) }: { categories?: string[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);
    const response = await fetch("/api/finance/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData))
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error || "Unable to save transaction.");
      setIsSubmitting(false);
      return;
    }

    router.refresh();
  }

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        void handleSubmit(new FormData(event.currentTarget));
      }}
    >
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Amount</label>
        <Input name="amount" type="number" min="0.01" step="0.01" placeholder="3250.00" required />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Type</label>
        <Select name="type" defaultValue="EXPENSE">
          <option value="EXPENSE">Expense</option>
          <option value="INCOME">Income</option>
        </Select>
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Category</label>
        <Input name="category" placeholder="Rent, salary, travel" required list="transaction-categories" />
        <datalist id="transaction-categories">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Date</label>
        <Input name="occurredAt" type="date" required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Description</label>
        <Input name="description" placeholder="Optional context for the ledger" />
      </div>
      {error ? <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 md:col-span-2">{error}</p> : null}
      <Button type="submit" className="md:col-span-2" disabled={isSubmitting}>
        {isSubmitting ? "Recording..." : "Record transaction"}
      </Button>
    </form>
  );
}
