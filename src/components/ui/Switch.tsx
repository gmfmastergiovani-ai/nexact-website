import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type SwitchProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  checked?: boolean;
};

export function Switch({ checked = false, className, ...props }: SwitchProps) {
  return (
    <button
      aria-checked={checked}
      className={cn(
        "relative inline-flex h-6 w-11 items-center rounded-full border transition duration-250 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "border-brand-600 bg-brand-600"
          : "border-slate-300 bg-slate-200",
        className,
      )}
      role="switch"
      type="button"
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          "size-5 rounded-full bg-white shadow-xs transition duration-250",
          checked ? "translate-x-5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}
