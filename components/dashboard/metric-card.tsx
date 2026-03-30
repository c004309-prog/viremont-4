import { Card } from "@/components/ui/card";

export function MetricCard({
  label,
  value,
  detail,
  tone = "neutral"
}: {
  label: string;
  value: string;
  detail: string;
  tone?: "neutral" | "positive" | "premium";
}) {
  return (
    <Card
      className={
        tone === "premium"
          ? "space-y-3 border-gold/20 bg-[linear-gradient(180deg,rgba(201,162,74,0.12),rgba(255,255,255,0.03))]"
          : "space-y-3"
      }
    >
      <p className="text-xs uppercase tracking-[0.22em] text-slate-400">{label}</p>
      <h3 className={tone === "positive" ? "text-3xl font-semibold text-emerald-300" : "text-3xl font-semibold text-white"}>
        {value}
      </h3>
      <p className="text-sm text-slate-400">{detail}</p>
    </Card>
  );
}
