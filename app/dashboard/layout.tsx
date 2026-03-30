import { Sidebar } from "@/components/layout/sidebar";
import { requireSession } from "@/lib/session";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();

  return (
    <main className="mx-auto flex min-h-screen max-w-[1600px] flex-col gap-6 px-4 py-5 lg:flex-row lg:px-6">
      <Sidebar tier={session.user.tier} email={session.user.email || "Unknown"} />
      <div className="flex-1 space-y-6">
        <section className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] px-6 py-5 shadow-panel backdrop-blur-xl">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-slate-400">Viremont workspace</p>
              <h1 className="mt-2 text-3xl font-semibold text-white">Capital control layer</h1>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-gold/10 px-4 py-3 text-sm text-slate-200">
              Signed in as <span className="font-semibold text-white">{session.user.email}</span>
            </div>
          </div>
        </section>
        {children}
      </div>
    </main>
  );
}
