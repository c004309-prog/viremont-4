import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SignUpForm } from "@/components/forms/sign-up-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.05fr_0.95fr]">
      <section className="space-y-8">
        <Logo />
        <div className="space-y-5">
          <Badge>Open a secure workspace</Badge>
          <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-white md:text-6xl">
            Create an account that feels like access to infrastructure, not a generic dashboard.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            Start with personal finance controls, add live holdings on Pro, and expand later into business and team financial operations.
          </p>
        </div>
        <Card className="grid gap-4 bg-black/15 md:grid-cols-3">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Cash flow</p>
            <p className="text-sm leading-7 text-slate-300">Income, expenses, categories, and recent balance visibility on the free tier.</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Investments</p>
            <p className="text-sm leading-7 text-slate-300">Portfolio positions, live quotes, and P/L calculations in the premium layer.</p>
          </div>
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Expansion</p>
            <p className="text-sm leading-7 text-slate-300">Built to grow into exports, business accounts, and collaborative financial surfaces.</p>
          </div>
        </Card>
      </section>

      <Card className="mx-auto w-full max-w-xl border-gold/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(7,17,31,0.92))] p-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Create access</p>
            <h2 className="text-3xl font-semibold text-white">Open your Viremont account</h2>
            <p className="text-sm leading-7 text-slate-400">Create the account and drop directly into the dashboard. No fake upgrade path, no dead-end registration page.</p>
          </div>
          <SignUpForm />
          <p className="text-sm text-slate-400">
            Already inside the platform?{" "}
            <Link className="text-gold" href="/login">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
