import type { HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/cn";
import type { ComponentVariant } from "@/types/design-system";

const iconStyles: Record<ComponentVariant, string> = {
  primary: "border-brand-200 bg-brand-50 text-brand-700",
  secondary: "border-navy-800 bg-navy-900 text-cyan-400",
  outline: "border-slate-200 bg-white text-content-primary",
  ghost: "border-transparent bg-slate-100 text-content-secondary",
  danger: "border-danger-100 bg-danger-50 text-danger-700",
  success: "border-success-100 bg-success-50 text-success-700",
};

type IconBoxProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: ComponentVariant;
};

export function IconBox({
  children,
  className,
  variant = "primary",
  ...props
}: IconBoxProps) {
  return (
    <div
      className={cn(
        "grid size-12 shrink-0 place-items-center rounded-lg border",
        iconStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
