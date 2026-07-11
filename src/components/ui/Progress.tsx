import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ProgressProps = HTMLAttributes<HTMLDivElement> & {
  label?: string;
  value: number;
};

export function Progress({ className, label, value, ...props }: ProgressProps) {
  const safeValue = Math.max(0, Math.min(100, value));

  return (
    <div
      aria-label={label}
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={safeValue}
      className={cn("h-2 overflow-hidden rounded-full bg-slate-200", className)}
      role="progressbar"
      {...props}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-brand-600 to-cyan-400 transition-[width] duration-500"
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}
