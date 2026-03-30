import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SignUpForm } from "@/components/forms/sign-up-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <main className="mx-auto grid min-h-screen max-w-[1480px] items-center gap-10 px-6 py-10 xl:grid-cols-[1.02fr_0.98fr]">
      <section className="space-y-8">
        <Logo />
        <div className="space-y-5">
          <Badge>Open a workspace</Badge>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[0.96] text-white md:text-6xl">
            Create an account that feels like access to a system, not a toy dashboard.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            Start with the finance core, keep the student route available where relevant, and move into the premium portfolio and reporting surfaces when the account needs more depth.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Ledger</p>
            <p className="text-sm leading-7 text-slate-300">Income, expenses, categories, and balance control remain available on free.</p>
          </Card>
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Portfolio</p>
            <p className="text-sm leading-7 text-slate-300">Premium access unlocks live pricing, current value, and profit and loss reporting.</p>
          </Card>
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Expansion</p>
            <p className="text-sm leading-7 text-slate-300">The system is structured to grow into deeper reporting, business accounts, and team workflows.</p>
          </Card>
        </div>
      </section>

      <Card className="mx-auto w-full max-w-xl border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))] p-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-slate-500">Create account</p>
            <h2 className="text-3xl font-semibold text-white">Open Viremont</h2>
            <p className="text-sm leading-7 text-slate-400">
              Registration drops the account directly into the product. Student email detection remains suggestive only and still requires confirmation.
            </p>
          </div>
          <SignUpForm />
          <p className="text-sm text-slate-400">
            Already registered?{" "}
            <Link className="text-gold" href="/login">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
