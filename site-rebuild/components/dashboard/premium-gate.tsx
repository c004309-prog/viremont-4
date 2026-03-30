import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function PremiumGate() {
  return (
    <Card className="space-y-5 border-gold/25 bg-[linear-gradient(180deg,rgba(201,162,74,0.08),rgba(9,12,18,0.98))]">
      <Badge>Paid feature</Badge>
      <div className="space-y-2">
        <h3 className="text-3xl font-semibold text-white">Portfolio intelligence starts on Student and expands on Pro.</h3>
        <p className="max-w-2xl text-sm leading-7 text-slate-300">
          This surface stays locked until billing activates a paid tier. Student unlocks the live portfolio module and advanced analytics. Pro adds insights, exports, and unlimited depth on top of that layer.
        </p>
      </div>
      <div className="grid gap-3 text-sm text-slate-300 md:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">Live quote retrieval with server-held API access and cache protection.</div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">Position book review with marked value, profit, loss, and change metrics.</div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-4">Portfolio-linked reporting separated from the free ledger and extended further on Pro.</div>
      </div>
      <Link href="/dashboard/billing">
        <Button>View paid tiers</Button>
      </Link>
    </Card>
  );
}
