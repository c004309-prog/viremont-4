import Link from "next/link";
import type { Route } from "next";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { formatTierLabel } from "@/lib/tiers";

const navigation: Array<{ href: Route; label: string }> = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard/finance", label: "Finance" },
  { href: "/dashboard/analytics", label: "Analytics" },
  { href: "/dashboard/investments", label: "Investments" },
  { href: "/dashboard/billing", label: "Billing" }
];

export function Sidebar({ tier, email }: { tier: string; email: string }) {
  return (
    <aside className="flex w-full max-w-xs flex-col gap-8 rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(12,24,43,0.96),rgba(4,11,21,0.92))] p-6 shadow-glow">
      <Logo />
      <div className="space-y-3">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Command layers</p>
        <nav className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-2xl border border-transparent px-4 py-3 text-sm text-slate-300 transition hover:border-line hover:bg-white/5 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="rounded-[28px] border border-gold/20 bg-[radial-gradient(circle_at_top,rgba(201,162,74,0.15),rgba(255,255,255,0.04)_65%)] p-4">
        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Platform posture</p>
        <p className="mt-3 text-sm leading-6 text-slate-200">Your workspace is isolated by authenticated session, scoped records, and server-side market access only.</p>
      </div>
      <div className="mt-auto space-y-3 rounded-[28px] border border-white/10 bg-white/[0.04] p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs uppercase tracking-[0.22em] text-slate-400">Tier</span>
          <Badge>{formatTierLabel(tier)}</Badge>
        </div>
        <p className="truncate text-sm text-slate-300">{email}</p>
        <SignOutButton />
      </div>
    </aside>
  );
}
