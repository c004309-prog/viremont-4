import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full border border-line bg-gold/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-gold",
        className
      )}
    >
      {children}
    </span>
  );
}
