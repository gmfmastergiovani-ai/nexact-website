import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";
import type { ComponentVariant } from "@/types/design-system";

const badgeStyles: Record<ComponentVariant, string> = {
  primary: "border-brand-200 bg-brand-50 text-brand-700",
  secondary: "border-slate-200 bg-slate-100 text-slate-700",
  outline: "border-slate-300 bg-transparent text-content-secondary",
  ghost: "border-transparent bg-transparent text-content-secondary",
  danger: "border-danger-100 bg-danger-50 text-danger-700",
  success: "border-success-100 bg-success-50 text-success-700",
};

type BadgeProps = HTMLAttributes<HTMLSpanElement> & {
  variant?: ComponentVariant;
};

export function Badge({
  className,
  variant = "primary",
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold leading-none shadow-[inset_0_1px_0_rgb(255_255_255/0.45)]",
        badgeStyles[variant],
        className,
      )}
      {...props}
    />
  );
}
