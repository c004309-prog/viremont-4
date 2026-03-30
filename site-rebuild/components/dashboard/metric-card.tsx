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
          ? "space-y-4 border-gold/25 bg-[linear-gradient(180deg,rgba(201,162,74,0.1),rgba(11,15,22,0.96))]"
          : "space-y-4"
      }
    >
      <p className="text-[11px] uppercase tracking-[0.22em] text-slate-500">{label}</p>
      <h3 className={tone === "positive" ? "text-3xl font-semibold text-emerald-300" : "text-3xl font-semibold text-white"}>
        {value}
      </h3>
      <p className="text-sm leading-6 text-slate-400">{detail}</p>
    </Card>
  );
}
