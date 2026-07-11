import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type SectionProps = HTMLAttributes<HTMLElement> & {
  spacing?: "compact" | "default" | "spacious";
};

const spacingStyles = {
  compact: "py-10 sm:py-12",
  default: "py-16 sm:py-18 lg:py-22",
  spacious: "py-22 sm:py-24 lg:py-30",
};

export function Section({
  className,
  spacing = "default",
  ...props
}: SectionProps) {
  return (
    <section className={cn(spacingStyles[spacing], className)} {...props} />
  );
}
