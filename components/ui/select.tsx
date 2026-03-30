import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-2xl border border-white/10 bg-[#08111f]/90 px-4 py-3 text-sm text-white outline-none focus:border-gold/70 focus:bg-[#0b1729]",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
