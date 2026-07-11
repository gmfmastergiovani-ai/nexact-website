import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

const sizeStyles = {
  sm: "text-sm leading-relaxed",
  md: "text-base leading-relaxed",
  lg: "text-lg leading-relaxed sm:text-xl",
};

type ParagraphProps = HTMLAttributes<HTMLParagraphElement> & {
  size?: keyof typeof sizeStyles;
};

export function Paragraph({
  className,
  size = "md",
  ...props
}: ParagraphProps) {
  return (
    <p
      className={cn("text-content-secondary", sizeStyles[size], className)}
      {...props}
    />
  );
}
