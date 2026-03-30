import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full rounded-lg border border-white/10 bg-[#0a111b] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-gold/55 focus:bg-[#0d1521]",
        className
      )}
      {...props}
    />
  );
}
