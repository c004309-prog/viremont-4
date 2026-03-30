import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { STUDENT_TRANSACTION_LIMIT, TIER_FEATURES } from "@/lib/tiers";

const plans = [
  {
    tier: "Free",
    price: "GBP 0",
    summary: "The operational finance layer. Useful by itself and not buried behind a fake paywall.",
    features: [
      "Transaction CRUD",
      "Categories and balance tracking",
      "Dashboard and recent analytics",
      "Protected routes and user-scoped storage"
    ]
  },
  {
    tier: "Student",
    price: "GBP 5.99",
    summary: "The middle tier. Live portfolio access and advanced analytics without the Pro-only intelligence controls.",
    features: [
      "Investment tracker with live market data",
      "Profit and loss, current value, and portfolio performance",
      "Advanced analytics workbench with comparisons, recurring charges, and category momentum",
      `Extended history up to ${STUDENT_TRANSACTION_LIMIT} transactions`
    ]
  },
  {
    tier: "Pro",
    price: "GBP 15",
    summary: "The top tier. Insights, exports, and unlimited reporting depth on top of the Student layer.",
    features: [
      "Insights engine and alert-style financial signals",
      "CSV and PDF export workflows",
      "Unlimited transaction and reporting history",
      "Full reporting depth with the complete tier stack unlocked"
    ]
  }
];

const comparisonRows = [
  { label: "Transaction ledger", free: "Included", student: "Included", pro: "Included" },
  { label: "Recent analytics", free: "Included", student: "Included", pro: "Included" },
  { label: "Advanced analytics", free: "Not available", student: "Included", pro: "Included" },
  { label: "Live portfolio pricing", free: "Not available", student: "Included", pro: "Included" },
  { label: "Insights engine", free: "Not available", student: "Not available", pro: "Included" },
  { label: "CSV / PDF exports", free: "Not available", student: "Not available", pro: "Included" },
  { label: "Unlimited history", free: "Not available", student: "Extended only", pro: "Included" }
];

export default function PricingPage() {
  return (
    <main className="mx-auto max-w-[1480px] px-6 py-10">
      <section className="grid gap-8 border-b border-white/10 pb-10 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="space-y-5">
          <Badge>Plan architecture</Badge>
          <h1 className="max-w-5xl text-5xl font-semibold leading-[0.96] text-white md:text-6xl">
            The tiers are now deliberately separate.
          </h1>
          <p className="max-w-3xl text-base leading-8 text-slate-300">
            Free is the finance core. Student is the advanced workbench and live portfolio layer. Pro is the intelligence and export layer. The plans are meant to step upward in capability, not just in price.
          </p>
        </div>
        <Card className="space-y-4 border-gold/20 bg-[linear-gradient(180deg,rgba(18,24,36,0.96),rgba(8,12,18,0.98))]">
          <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Feature separation</p>
          <div className="grid gap-3">
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-slate-300">
              Free covers the essentials and stays viable on its own.
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-slate-300">
              Student unlocks analytics and portfolio tooling without inheriting the Pro-only intelligence stack.
            </div>
            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-slate-300">
              Pro keeps the highest-value reporting controls, exports, and unlimited depth separate.
            </div>
          </div>
        </Card>
      </section>

      <section className="mt-10 grid gap-6 xl:grid-cols-3">
        {plans.map((plan) => (
          <Card
            key={plan.tier}
            className={
              plan.tier === "Pro"
                ? "border-gold/25 bg-[linear-gradient(180deg,rgba(201,162,74,0.1),rgba(10,14,21,0.98))]"
                : plan.tier === "Student"
                  ? "bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(8,12,18,0.96))]"
                  : "bg-[linear-gradient(180deg,rgba(14,20,30,0.94),rgba(8,12,18,0.96))]"
            }
          >
            <div className="space-y-5">
              <div className="space-y-3">
                <p className={`text-[11px] uppercase tracking-[0.24em] ${plan.tier === "Pro" ? "text-gold" : "text-slate-500"}`}>{plan.tier}</p>
                <h2 className="text-4xl font-semibold text-white">
                  {plan.price}
                  <span className="ml-2 text-sm font-medium text-slate-500">per month</span>
                </h2>
                <p className="text-sm leading-7 text-slate-300">{plan.summary}</p>
              </div>
              <div className="space-y-3">
                {plan.features.map((feature) => (
                  <div key={feature} className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm leading-7 text-slate-300">
                    {feature}
                  </div>
                ))}
              </div>
              <Link href="/register">
                <Button variant={plan.tier === "Pro" ? "primary" : "secondary"} className="w-full">
                  Create account
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </section>

      <section className="mt-10">
        <Card className="p-0">
          <div className="border-b border-white/10 px-6 py-5">
            <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Comparison table</p>
            <h2 className="mt-2 text-3xl font-semibold text-white">Feature boundaries</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-[0.22em] text-slate-500">
                  <th className="px-6 py-4 font-medium">Capability</th>
                  <th className="px-6 py-4 font-medium">Free</th>
                  <th className="px-6 py-4 font-medium">Student</th>
                  <th className="px-6 py-4 font-medium">Pro</th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-white/10 last:border-b-0">
                    <td className="px-6 py-4 text-slate-300">{row.label}</td>
                    <td className="px-6 py-4 text-slate-400">{row.free}</td>
                    <td className="px-6 py-4 text-slate-200">{row.student}</td>
                    <td className="px-6 py-4 text-gold">{row.pro}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section className="mt-10 grid gap-6 xl:grid-cols-3">
        <Card className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Free features</p>
          {TIER_FEATURES.free.map((feature) => (
            <p key={feature} className="text-sm leading-7 text-slate-300">
              {feature}
            </p>
          ))}
        </Card>
        <Card className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Student features</p>
          {TIER_FEATURES.student.map((feature) => (
            <p key={feature} className="text-sm leading-7 text-slate-300">
              {feature}
            </p>
          ))}
        </Card>
        <Card className="space-y-3">
          <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Pro features</p>
          {TIER_FEATURES.pro.map((feature) => (
            <p key={feature} className="text-sm leading-7 text-slate-300">
              {feature}
            </p>
          ))}
        </Card>
      </section>
    </main>
  );
}
