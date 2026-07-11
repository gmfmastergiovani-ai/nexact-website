import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import type { ComponentVariant } from "@/types/design-system";

const cardStyles: Record<ComponentVariant, string> = {
  primary:
    "border-brand-200 bg-gradient-to-br from-white via-brand-50 to-cyan-50",
  secondary:
    "border-white/10 bg-gradient-to-br from-navy-900 to-navy-950 text-white",
  outline: "border-slate-200/80 bg-white/95",
  ghost: "border-transparent bg-slate-100/70",
  danger: "border-danger-100 bg-danger-50",
  success: "border-success-100 bg-success-50",
};

type CardProps = HTMLAttributes<HTMLDivElement> & {
  interactive?: boolean;
  variant?: ComponentVariant;
};

export function Card({
  className,
  interactive = false,
  variant = "outline",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border p-6 shadow-xs backdrop-blur-sm",
        cardStyles[variant],
        interactive &&
          "transition duration-300 will-change-transform hover:-translate-y-1 hover:border-brand-300 hover:shadow-soft",
        className,
      )}
      {...props}
    />
  );
}
