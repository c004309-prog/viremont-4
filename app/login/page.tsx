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
    <main className="mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-6 py-10 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="space-y-8">
        <Logo />
        <div className="space-y-5">
          <Badge>Secure access</Badge>
          <h1 className="max-w-4xl text-5xl font-semibold leading-tight text-white md:text-6xl">
            Re-enter the capital layer you use to track movement, risk, and premium analytics.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            Every route stays session-protected. Quote retrieval stays on the server. User data remains scoped to the authenticated account only.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="space-y-3 bg-black/15">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Private</p>
            <p className="text-sm leading-7 text-slate-300">Credentials-based access with isolated records and protected routes.</p>
          </Card>
          <Card className="space-y-3 bg-black/15">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Server-held</p>
            <p className="text-sm leading-7 text-slate-300">Market keys stay on the backend. No client-side external API calls.</p>
          </Card>
          <Card className="space-y-3 bg-black/15">
            <p className="text-xs uppercase tracking-[0.22em] text-gold">Premium</p>
            <p className="text-sm leading-7 text-slate-300">Free tier for ledger control, Pro for portfolio intelligence and analytics.</p>
          </Card>
        </div>
      </section>

      <Card className="mx-auto w-full max-w-xl border-gold/20 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(7,17,31,0.92))] p-8">
        <div className="space-y-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Member login</p>
            <h2 className="text-3xl font-semibold text-white">Enter Viremont</h2>
            <p className="text-sm leading-7 text-slate-400">Sign in to access your cash ledger, holdings, billing controls, and live intelligence surface.</p>
          </div>
          {wasRegistered ? (
            <div className="rounded-[24px] border border-emerald-400/20 bg-emerald-400/10 px-4 py-4 text-sm text-emerald-200">
              Account created. Sign in with the credentials you just set, or use the automatic redirect if it already opened.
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
