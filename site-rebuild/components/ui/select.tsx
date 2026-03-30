import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "w-full rounded-lg border border-white/10 bg-[#0a111b] px-4 py-3 text-sm text-white outline-none transition focus:border-gold/55 focus:bg-[#0d1521]",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
}
