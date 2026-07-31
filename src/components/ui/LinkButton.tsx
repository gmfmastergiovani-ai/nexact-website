import Link from "next/link";
import type { ReactNode } from "react";

import { buttonSizeStyles, buttonVariantStyles } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import type { ComponentSize, ComponentVariant } from "@/types/design-system";

type LinkButtonProps = {
  children: ReactNode;
  className?: string;
  download?: string;
  href: string;
  size?: ComponentSize;
  variant?: ComponentVariant;
};

export function LinkButton({
  children,
  className,
  download,
  href,
  size = "md",
  variant = "primary",
}: LinkButtonProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-md border font-semibold transition duration-250 will-change-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 active:translate-y-0 active:scale-[0.985]",
        buttonVariantStyles[variant],
        buttonSizeStyles[size],
        className,
      )}
      download={download}
      href={href}
    >
      {children}
    </Link>
  );
}
