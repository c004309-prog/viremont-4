import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const pillars = [
  {
    label: "Capital visibility",
    text: "Track personal cash flow, portfolio exposure, and premium metrics from one controlled surface."
  },
  {
    label: "Server-only markets",
    text: "Live prices stay on the backend with quote caching and no client-side secret leakage."
  },
  {
    label: "Expansion ready",
    text: "Structured to grow into subscriptions, exports, team workspaces, and corporate finance views."
  }
];

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(201,162,74,0.15),transparent_22%),radial-gradient(circle_at_85%_8%,rgba(48,90,166,0.18),transparent_18%)]" />
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-8">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <div className="flex gap-3">
            <Link href="/login">
              <Button variant="ghost">Log in</Button>
            </Link>
            <Link href="/register">
              <Button>Create account</Button>
            </Link>
          </div>
        </header>

        <section className="grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-8">
            <Badge>Premium wealth operating layer</Badge>
            <div className="space-y-5">
              <h1 className="max-w-5xl text-5xl font-semibold leading-[1.02] text-white md:text-7xl">
                Built for people who want their money stack to feel engineered, not improvised.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300">
                Viremont gives you a private capital workspace for transaction control, investment monitoring, subscription-gated analytics, and the next phase of fintech expansion.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/register">
                <Button className="min-w-52">Open your workspace</Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" className="min-w-44">
                  Access existing account
                </Button>
              </Link>
            </div>
            <div className="grid gap-4 pt-4 md:grid-cols-3">
              {pillars.map((pillar) => (
                <Card key={pillar.label} className="min-h-44 space-y-4 bg-black/15">
                  <p className="text-xs uppercase tracking-[0.28em] text-gold">{pillar.label}</p>
                  <p className="text-sm leading-7 text-slate-300">{pillar.text}</p>
                </Card>
              ))}
            </div>
          </div>

          <Card className="relative overflow-hidden border-gold/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(8,15,28,0.88))] p-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(201,162,74,0.18),transparent_34%)]" />
            <div className="relative space-y-6 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Command preview</p>
                  <h2 className="mt-2 text-3xl font-semibold text-white">Private wealth cockpit</h2>
                </div>
                <Badge>Pro aware</Badge>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-[24px] border border-white/10 bg-[#08111f]/85 p-5">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Net liquidity</p>
                  <p className="mt-3 text-4xl font-semibold text-white">$128,240</p>
                  <p className="mt-2 text-sm text-emerald-300">+12.4% month over month</p>
                </div>
                <div className="rounded-[24px] border border-white/10 bg-[#08111f]/85 p-5">
                  <p className="text-xs uppercase tracking-[0.22em] text-slate-500">Portfolio value</p>
                  <p className="mt-3 text-4xl font-semibold text-white">$412,980</p>
                  <p className="mt-2 text-sm text-gold">Live market pricing on Pro</p>
                </div>
              </div>
              <div className="rounded-[24px] border border-white/10 bg-black/20 p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Capital motion</p>
                  <span className="text-xs text-slate-500">Last 30 days</span>
                </div>
                <div className="mt-6 grid grid-cols-12 items-end gap-2">
                  {[42, 58, 39, 61, 66, 48, 73, 67, 81, 76, 88, 95].map((height, index) => (
                    <div
                      key={height + index}
                      className="rounded-t-full bg-[linear-gradient(180deg,rgba(201,162,74,0.95),rgba(201,162,74,0.22))]"
                      style={{ height: `${height * 1.1}px` }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </Card>
        </section>
      </div>
    </main>
  );
}
