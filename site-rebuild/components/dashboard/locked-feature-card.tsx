import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function LockedFeatureCard({
  title,
  description,
  bullets
}: {
  title: string;
  description: string;
  bullets: string[];
}) {
  return (
    <Card className="space-y-4 border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.08),rgba(10,13,19,0.98))]">
      <div className="flex items-center justify-between gap-4">
        <Badge>Locked on Free</Badge>
        <span className="text-[11px] uppercase tracking-[0.22em] text-slate-500">Premium boundary</span>
      </div>
      <div className="space-y-2">
        <h3 className="text-2xl font-semibold text-white">{title}</h3>
        <p className="text-sm leading-7 text-slate-300">{description}</p>
      </div>
      <div className="space-y-3">
        {bullets.map((bullet, index) => (
          <div key={bullet} className="flex gap-4 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-4 text-sm text-slate-300">
            <span className="text-[11px] uppercase tracking-[0.22em] text-slate-600">{String(index + 1).padStart(2, "0")}</span>
            <span className="leading-7">{bullet}</span>
          </div>
        ))}
      </div>
      <Link href="/dashboard/billing">
        <Button>Upgrade to Pro</Button>
      </Link>
    </Card>
  );
}
