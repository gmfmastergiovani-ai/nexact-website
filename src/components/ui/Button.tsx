import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";
import type { ComponentSize, ComponentVariant } from "@/types/design-system";

export const buttonVariantStyles: Record<ComponentVariant, string> = {
  primary:
    "border-brand-600 bg-gradient-to-b from-brand-500 to-brand-700 text-white shadow-brand hover:border-brand-500 hover:from-brand-400 hover:to-brand-700",
  secondary:
    "border-navy-900 bg-gradient-to-b from-navy-800 to-navy-950 text-white shadow-soft hover:border-navy-800 hover:from-navy-800 hover:to-navy-900",
  outline:
    "border-slate-300 bg-white/90 text-content-primary shadow-xs hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700",
  ghost:
    "border-transparent bg-transparent text-content-secondary hover:bg-slate-100 hover:text-content-primary",
  danger:
    "border-danger-700 bg-danger-700 text-white shadow-soft hover:border-danger-800 hover:bg-danger-800",
  success:
    "border-success-700 bg-success-700 text-white shadow-soft hover:border-success-800 hover:bg-success-800",
};

export const buttonSizeStyles: Record<ComponentSize, string> = {
  sm: "min-h-9 px-3.5 py-2 text-sm",
  md: "min-h-11 px-5 py-2.5 text-sm",
  lg: "min-h-12 px-6 py-3 text-base",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  size?: ComponentSize;
  variant?: ComponentVariant;
};

export function Button({
  children,
  className,
  size = "md",
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border font-semibold transition duration-250 will-change-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 active:translate-y-0 active:scale-[0.985] disabled:pointer-events-none disabled:translate-y-0 disabled:opacity-50",
        buttonVariantStyles[variant],
        buttonSizeStyles[size],
        className,
      )}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
