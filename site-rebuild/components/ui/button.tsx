import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ className, variant = "primary", children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-lg border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] transition duration-200",
        variant === "primary" &&
          "border-gold/35 bg-[linear-gradient(180deg,#d7b15a,#b78d35)] text-midnight shadow-[0_12px_34px_rgba(0,0,0,0.32)] hover:-translate-y-0.5 hover:brightness-105",
        variant === "secondary" &&
          "border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.02))] text-white hover:-translate-y-0.5 hover:border-gold/25 hover:bg-white/[0.09]",
        variant === "ghost" && "border-transparent bg-transparent text-slate-400 hover:text-white",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
