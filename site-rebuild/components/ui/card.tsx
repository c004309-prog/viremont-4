import type { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

export function Card({ className, children }: PropsWithChildren<{ className?: string }>) {
  return (
    <section
      className={cn(
        "rounded-xl border border-white/10 bg-[linear-gradient(180deg,rgba(12,18,28,0.94),rgba(7,11,18,0.94))] p-6 shadow-[0_22px_70px_rgba(0,0,0,0.42)] backdrop-blur-xl before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-px before:bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.12),transparent)] before:content-[''] relative overflow-hidden",
        className
      )}
    >
      {children}
    </section>
  );
}
