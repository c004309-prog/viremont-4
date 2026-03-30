import Link from "next/link";
import type { Route } from "next";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { SignOutButton } from "@/components/layout/sign-out-button";
import { formatTierLabel } from "@/lib/tiers";

const navigation: Array<{ href: Route; label: string }> = [
  { href: "/dashboard", label: "Command" },
  { href: "/dashboard/finance", label: "Ledger" },
  { href: "/dashboard/analytics", label: "Reports" },
  { href: "/dashboard/investments", label: "Portfolio" },
  { href: "/dashboard/billing", label: "Billing" }
];

export function Sidebar({ tier, email }: { tier: string; email: string }) {
  return (
    <aside className="flex w-full max-w-xs flex-col gap-8 rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(11,16,25,0.97),rgba(7,11,17,0.98))] p-6 shadow-[0_28px_70px_rgba(0,0,0,0.45)]">
      <Logo />
      <div className="space-y-4">
        <p className="text-[11px] uppercase tracking-[0.26em] text-slate-500">Navigation</p>
        <nav className="space-y-2">
          {navigation.map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-lg border border-transparent px-4 py-3 text-sm text-slate-300 transition hover:border-gold/20 hover:bg-white/[0.04] hover:text-white"
            >
              <span>{item.label}</span>
              <span className="text-[10px] uppercase tracking-[0.22em] text-slate-600">{String(index + 1).padStart(2, "0")}</span>
            </Link>
          ))}
        </nav>
      </div>
      <div className="rounded-lg border border-gold/18 bg-[linear-gradient(180deg,rgba(201,162,74,0.08),rgba(201,162,74,0.02))] p-4">
        <p className="text-[11px] uppercase tracking-[0.24em] text-slate-500">Platform state</p>
        <div className="mt-4 space-y-3 text-sm text-slate-300">
          <div className="flex items-center justify-between">
            <span>Data scope</span>
            <span className="text-emerald-300">User isolated</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Market access</span>
            <span className="text-slate-200">Server side</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Workspace tier</span>
            <span className="text-gold">{formatTierLabel(tier)}</span>
          </div>
        </div>
      </div>
      <div className="mt-auto space-y-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Account</span>
          <Badge>{formatTierLabel(tier)}</Badge>
        </div>
        <p className="truncate text-sm text-slate-300">{email}</p>
        <SignOutButton />
      </div>
    </aside>
  );
}
