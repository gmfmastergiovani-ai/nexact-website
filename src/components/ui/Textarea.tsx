import type { TextareaHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
};

export function Textarea({ className, invalid, ...props }: TextareaProps) {
  return (
    <textarea
      aria-invalid={invalid || undefined}
      className={cn(
        "min-h-32 w-full resize-y rounded-md border border-slate-300 bg-white/95 px-3.5 py-3 text-base text-content-primary shadow-xs transition duration-250 placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500",
        invalid &&
          "border-danger-600 focus:border-danger-600 focus:ring-danger-100",
        className,
      )}
      {...props}
    />
  );
}
