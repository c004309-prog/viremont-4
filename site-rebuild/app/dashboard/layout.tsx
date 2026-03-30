import { Sidebar } from "@/components/layout/sidebar";
import { requireSession } from "@/lib/session";
import { formatTierLabel } from "@/lib/tiers";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <main className="mx-auto flex min-h-screen max-w-[1650px] flex-col gap-6 px-4 py-5 lg:flex-row lg:px-6">
      <Sidebar tier={session.user.tier} email={session.user.email || "Unknown"} />
      <div className="flex-1 space-y-6">
        <section className="rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(14,20,31,0.96),rgba(8,12,18,0.98))] px-6 py-5 shadow-[0_28px_70px_rgba(0,0,0,0.4)]">
          <div className="grid gap-4 xl:grid-cols-[1fr_auto] xl:items-center">
            <div className="space-y-2">
              <p className="text-[11px] uppercase tracking-[0.28em] text-slate-500">Workspace command shell</p>
              <h1 className="text-4xl font-semibold text-white">Premium finance, visible in modules</h1>
              <p className="max-w-3xl text-sm leading-7 text-slate-400">
                The dashboard is structured as a set of product surfaces. Core ledger actions remain accessible. Premium layers add reporting depth, live holdings intelligence, exports, and billing-controlled access.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
                <p className="text-[10px] uppercase tracking-[0.22em] text-slate-500">Operator</p>
                <p className="mt-2 font-medium text-white">{session.user.email}</p>
              </div>
              <div className="rounded-lg border border-gold/18 bg-gold/10 px-4 py-3 text-sm text-slate-300">
                <p className="text-[10px] uppercase tracking-[0.22em] text-slate-500">Access tier</p>
                <p className="mt-2 font-medium text-white">{formatTierLabel(session.user.tier)}</p>
              </div>
            </div>
          </div>
        </section>
        {children}
      </div>
    </main>
  );
}
