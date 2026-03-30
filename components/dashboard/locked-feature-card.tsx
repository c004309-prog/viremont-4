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
    <Card className="space-y-4 border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.12),rgba(255,255,255,0.03))]">
      <Badge>Locked on Free</Badge>
      <div className="space-y-2">
        <h3 className="text-2xl font-semibold text-white">{title}</h3>
        <p className="text-sm leading-7 text-slate-300">{description}</p>
      </div>
      <div className="space-y-3">
        {bullets.map((bullet) => (
          <div key={bullet} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-4 text-sm text-slate-300">
            {bullet}
          </div>
        ))}
      </div>
      <Link href="/dashboard/billing">
        <Button>Upgrade to Pro</Button>
      </Link>
    </Card>
  );
}
