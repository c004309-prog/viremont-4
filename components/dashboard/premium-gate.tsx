import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function PremiumGate() {
  return (
    <Card className="space-y-5 border-gold/25 bg-[radial-gradient(circle_at_top_right,rgba(201,162,74,0.22),rgba(255,255,255,0.03)_48%,rgba(255,255,255,0.02)_100%)]">
      <Badge>Pro feature</Badge>
      <div className="space-y-2">
        <h3 className="text-3xl font-semibold text-white">Unlock live markets, analyst views, and export-grade reporting</h3>
        <p className="max-w-2xl text-sm text-slate-300">
          Pro enables live investment pricing, complete portfolio analytics, and export-ready reporting.
        </p>
      </div>
      <div className="grid gap-3 text-sm text-slate-300 md:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Live quote snapshots and holding-level P/L.</div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Premium dashboards built for investor-style review.</div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">Future-ready export and team-reporting surface.</div>
      </div>
      <Link href="/dashboard/billing">
        <Button>Upgrade to Pro</Button>
      </Link>
    </Card>
  );
}
