"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function InvestmentForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);

    const response = await fetch("/api/investments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(formData))
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      setError(payload.error || "Unable to add investment.");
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
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Asset name</label>
        <Input name="assetName" placeholder="Apple Inc." required />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Ticker</label>
        <Input name="symbol" placeholder="AAPL" required />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Quantity</label>
        <Input name="quantity" type="number" min="0.00000001" step="0.00000001" placeholder="12.5" required />
      </div>
      <div className="space-y-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Buy price</label>
        <Input name="buyPrice" type="number" min="0.0001" step="0.0001" placeholder="182.43" required />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Purchase date</label>
        <Input name="boughtAt" type="date" required />
      </div>
      {error ? <p className="rounded-lg border border-rose-500/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-300 md:col-span-2">{error}</p> : null}
      <Button type="submit" className="md:col-span-2" disabled={isSubmitting}>
        {isSubmitting ? "Recording..." : "Add position"}
      </Button>
    </form>
  );
}
