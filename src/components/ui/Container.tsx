import type { ElementType, HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type ContainerProps = HTMLAttributes<HTMLElement> & {
  as?: ElementType;
  size?: "default" | "narrow" | "wide";
};

const sizeStyles = {
  default: "max-w-content",
  narrow: "max-w-reading",
  wide: "max-w-[90rem]",
};

export function Container({
  as: Component = "div",
  className,
  size = "default",
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cn(
        "mx-auto w-full px-5 sm:px-6 lg:px-8",
        sizeStyles[size],
        className,
      )}
      {...props}
    />
  );
}
