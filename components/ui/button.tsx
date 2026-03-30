import type { ButtonHTMLAttributes, PropsWithChildren } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement>> & {
  variant?: "primary" | "secondary" | "ghost";
};

export function Button({ className, variant = "primary", children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm font-semibold tracking-[0.08em] transition duration-200",
        variant === "primary" && "bg-gold text-midnight shadow-[0_10px_40px_rgba(201,162,74,0.2)] hover:-translate-y-0.5 hover:bg-[#ddb968]",
        variant === "secondary" && "border border-line bg-white/[0.06] text-white hover:-translate-y-0.5 hover:bg-white/[0.11]",
        variant === "ghost" && "text-slate-300 hover:text-white",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
