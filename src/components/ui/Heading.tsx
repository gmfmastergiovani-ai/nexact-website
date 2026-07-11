import type { ElementType, HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const sizeStyles = {
  sm: "text-2xl sm:text-3xl",
  md: "text-3xl sm:text-4xl",
  lg: "text-4xl sm:text-5xl lg:text-6xl",
  xl: "text-5xl sm:text-6xl lg:text-7xl",
};

type HeadingProps = HTMLAttributes<HTMLHeadingElement> & {
  as?: ElementType;
  size?: keyof typeof sizeStyles;
};

export function Heading({
  as: Component = "h2",
  className,
  size = "md",
  ...props
}: HeadingProps) {
  return (
    <Component
      className={cn(
        "text-balance font-display font-bold leading-snug tracking-[-0.035em]",
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
}
