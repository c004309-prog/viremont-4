import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { SignInForm } from "@/components/forms/sign-in-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export default function LoginPage({
  searchParams
}: {
  searchParams?: {
    callbackUrl?: string;
    registered?: string;
  };
}) {
  const wasRegistered = searchParams?.registered === "1";

  return (
    <main className="mx-auto grid min-h-screen max-w-[1480px] items-center gap-10 px-6 py-10 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="space-y-8">
        <Logo />
        <div className="space-y-5">
          <Badge>Secure access</Badge>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[0.96] text-white md:text-6xl">
            Return to the financial command surface.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            Session enforcement, scoped data access, and server-held market logic keep the workspace isolated to the authenticated account.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Access</p>
            <p className="text-sm leading-7 text-slate-300">Credentials-based entry with protected routes and session checks.</p>
          </Card>
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Data scope</p>
            <p className="text-sm leading-7 text-slate-300">Ledger and portfolio records are resolved only for the signed-in operator.</p>
          </Card>
          <Card className="space-y-3 bg-[linear-gradient(180deg,rgba(14,20,30,0.9),rgba(9,13,20,0.96))]">
            <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Premium layer</p>
            <p className="text-sm leading-7 text-slate-300">Billing determines when the live portfolio and reporting surfaces unlock.</p>
          </Card>
        </div>
      </section>

      <Card className="mx-auto w-full max-w-xl border-gold/18 bg-[linear-gradient(180deg,rgba(17,23,35,0.96),rgba(8,12,18,0.98))] p-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.26em] text-slate-500">Workspace login</p>
            <h2 className="text-3xl font-semibold text-white">Enter Viremont</h2>
            <p className="text-sm leading-7 text-slate-400">Sign in to access your ledger, portfolio, billing controls, and reporting layers.</p>
          </div>
          {wasRegistered ? (
            <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-4 py-4 text-sm leading-7 text-emerald-200">
              Account created. Sign in with the credentials you just set.
            </div>
          ) : null}
          <SignInForm callbackUrl={searchParams?.callbackUrl} />
          <p className="text-sm text-slate-400">
            New to the platform?{" "}
            <Link className="text-gold" href="/register">
              Create an account
            </Link>
          </p>
        </div>
      </Card>
    </main>
  );
}
