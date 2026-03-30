import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const featureGrid = [
  {
    title: "Transactions and categories",
    tier: "Free",
    detail: "Record income and expenses, reuse categories, and manage the core ledger without hitting a paywall."
  },
  {
    title: "Balance and cash tracking",
    tier: "Free",
    detail: "See cash position derived from the full ledger instead of manually maintaining a separate sheet."
  },
  {
    title: "Advanced analytics",
    tier: "Pro",
    detail: "Move from recent snapshots into fuller reporting windows, trends, and deeper review surfaces."
  },
  {
    title: "Live portfolio book",
    tier: "Pro",
    detail: "Track holdings, current value, profit and loss, and percentage change using server-side quote retrieval."
  },
  {
    title: "Insights engine",
    tier: "Pro",
    detail: "Generate pattern-oriented signals around spending behavior and notable changes in financial posture."
  },
  {
    title: "Exports and billing control",
    tier: "Pro",
    detail: "Route paid access through Stripe, then unlock export workflows and higher-value reporting layers."
  }
];

const productLanes = [
  {
    label: "Free",
    price: "GBP 0",
    tone: "text-slate-200",
    copy: "Real utility from day one: ledger, categories, balance visibility, dashboard access, and recent analytics."
  },
  {
    label: "Student",
    price: "GBP 5.99",
    tone: "text-slate-100",
    copy: "The premium layer at a lower entry point after school-email detection and explicit confirmation."
  },
  {
    label: "Pro",
    price: "GBP 15",
    tone: "text-gold",
    copy: "The portfolio, analytics, insights, export, and reporting layer that should actually feel paid."
  }
];

const previewModules = [
  { name: "Ledger", value: "14,280", caption: "cash events reviewed" },
  { name: "Analytics", value: "6m", caption: "trend window" },
  { name: "Portfolio", value: "+8.42%", caption: "aggregate change" },
  { name: "Exports", value: "CSV / PDF", caption: "report outputs" }
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="mx-auto flex min-h-screen max-w-[1500px] flex-col px-6 py-8">
        <header className="flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <Logo />
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Link href="/pricing" className="rounded-md px-4 py-2 transition hover:bg-white/[0.04] hover:text-white">
              Pricing
            </Link>
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/register">
              <Button>Create account</Button>
            </Link>
          </div>
        </header>

        <section className="grid gap-8 py-12 xl:grid-cols-[1.02fr_0.98fr]">
          <div className="space-y-8">
            <Badge>Private finance, premium presence</Badge>
            <div className="space-y-5">
              <h1 className="max-w-5xl text-5xl font-semibold leading-[0.9] text-white md:text-7xl">
                New products do not get trust by looking cheap.
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-slate-300">
                Viremont needs two things at once: visible capability and a strong first impression. The free tier handles the financial essentials. The Pro tier introduces live portfolio intelligence, deeper reporting, and a product surface that feels worth paying for.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button className="min-w-56">Open your workspace</Button>
              </Link>
              <Link href="/pricing">
                <Button variant="secondary" className="min-w-44">
                  See plan structure
                </Button>
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {productLanes.map((lane) => (
                <Card key={lane.label} className={lane.label === "Pro" ? "border-gold/25 bg-[linear-gradient(180deg,rgba(201,162,74,0.12),rgba(10,14,21,0.96))]" : "bg-[linear-gradient(180deg,rgba(15,21,32,0.92),rgba(9,13,20,0.96))]"}>
                  <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">{lane.label}</p>
                  <p className={`mt-4 text-3xl font-semibold ${lane.tone}`}>{lane.price}</p>
                  <p className="mt-4 text-sm leading-7 text-slate-300">{lane.copy}</p>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <Card className="overflow-hidden border-gold/20 bg-[linear-gradient(180deg,rgba(17,24,37,0.94),rgba(10,14,21,0.98))] p-0">
              <div className="border-b border-white/10 px-6 py-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Pro preview</p>
                    <h2 className="mt-2 text-4xl font-semibold text-white">Make the features visible.</h2>
                  </div>
                  <div className="rounded-full border border-gold/25 bg-gold/10 px-3 py-1 text-[11px] uppercase tracking-[0.22em] text-gold">
                    Premium layer
                  </div>
                </div>
              </div>
              <div className="grid gap-0 xl:grid-cols-[1.08fr_0.92fr]">
                <div className="border-b border-white/10 px-6 py-5 xl:border-b-0 xl:border-r">
                  <div className="rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top,rgba(201,162,74,0.18),rgba(255,255,255,0.03)_46%,rgba(8,12,18,0.96)_100%)] p-5">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Portfolio theatre</p>
                    <div className="mt-5 grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-sm text-slate-400">Marked value</p>
                        <p className="mt-2 text-5xl font-semibold text-white">$184,230</p>
                        <p className="mt-2 text-sm text-emerald-300">+2.41% on the session</p>
                      </div>
                      <div className="grid gap-3">
                        <div className="rounded-2xl border border-white/10 bg-[#0b131d]/90 px-4 py-3 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">AAPL</span>
                            <span className="font-medium text-white">$198.14</span>
                          </div>
                          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-emerald-300">Profit +12.4%</p>
                        </div>
                        <div className="rounded-2xl border border-white/10 bg-[#0b131d]/90 px-4 py-3 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-500">NVDA</span>
                            <span className="font-medium text-white">$911.20</span>
                          </div>
                          <p className="mt-2 text-xs uppercase tracking-[0.2em] text-emerald-300">Profit +24.1%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-6 py-5">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Feature visibility</p>
                  <div className="mt-5 grid gap-3">
                    {previewModules.map((module) => (
                      <div key={module.name} className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-4">
                        <div className="flex items-end justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-400">{module.name}</p>
                            <p className="mt-2 text-2xl font-semibold text-white">{module.value}</p>
                          </div>
                          <p className="max-w-[8rem] text-right text-xs uppercase tracking-[0.2em] text-slate-500">{module.caption}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2 border-b border-white/10 pb-4 md:border-b-0 md:border-r md:pb-0 md:pr-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Core</p>
                <p className="text-sm leading-7 text-slate-300">Transactions, categories, balance calculation, and recent analytics stay useful without upgrade pressure.</p>
              </div>
              <div className="space-y-2 border-b border-white/10 pb-4 md:border-b-0 md:border-r md:pb-0 md:px-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Premium</p>
                <p className="text-sm leading-7 text-slate-300">Live market data, full reporting, portfolio tracking, insights, and exports define the paid layer.</p>
              </div>
              <div className="space-y-2 md:pl-4">
                <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Student</p>
                <p className="text-sm leading-7 text-slate-300">School-email detection suggests the student plan without auto-assigning it.</p>
              </div>
            </Card>
          </div>
        </section>

        <section className="border-t border-white/10 py-10">
          <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">What the product actually does</p>
              <h2 className="mt-2 text-4xl font-semibold text-white">Feature surface</h2>
            </div>
            <p className="max-w-2xl text-sm leading-7 text-slate-400">
              If a visitor cannot tell what they are buying within a minute, the product has already failed commercially.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureGrid.map((feature) => (
              <Card key={feature.title} className={feature.tier === "Pro" ? "border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.1),rgba(10,14,21,0.96))]" : "bg-[linear-gradient(180deg,rgba(14,20,30,0.92),rgba(9,13,20,0.96))]"}>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xl font-semibold text-white">{feature.title}</p>
                    <span className={`rounded-full px-3 py-1 text-[11px] uppercase tracking-[0.2em] ${feature.tier === "Pro" ? "border border-gold/25 bg-gold/10 text-gold" : "border border-white/10 bg-white/[0.04] text-slate-300"}`}>
                      {feature.tier}
                    </span>
                  </div>
                  <p className="text-sm leading-7 text-slate-300">{feature.detail}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
