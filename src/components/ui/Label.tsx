import type { LabelHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type LabelProps = LabelHTMLAttributes<HTMLLabelElement> & {
  required?: boolean;
};

export function Label({ children, className, required, ...props }: LabelProps) {
  return (
    <label
      className={cn(
        "block text-sm font-semibold text-content-primary",
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span aria-hidden="true" className="ml-1 text-danger-700">
          *
        </span>
      ) : null}
    </label>
  );
}
