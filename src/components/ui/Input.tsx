import type { InputHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
};

export function Input({ className, invalid, ...props }: InputProps) {
  return (
    <input
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-11 w-full rounded-md border border-slate-300 bg-white/95 px-3.5 py-2.5 text-base text-content-primary shadow-xs transition duration-250 placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
        invalid &&
          "border-danger-600 focus:border-danger-600 focus:ring-danger-100",
        className,
      )}
      {...props}
    />
  );
}
