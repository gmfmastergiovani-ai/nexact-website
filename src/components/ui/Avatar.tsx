import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type AvatarProps = HTMLAttributes<HTMLDivElement> & {
  label: string;
};

export function Avatar({ className, label, ...props }: AvatarProps) {
  const initials = label
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div
      aria-label={label}
      className={cn(
        "grid size-10 place-items-center rounded-full border border-brand-200 bg-gradient-to-br from-brand-50 to-cyan-50 text-sm font-bold text-brand-700 shadow-xs",
        className,
      )}
      role="img"
      {...props}
    >
      {initials || "NX"}
    </div>
  );
}
