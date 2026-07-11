import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ComponentVariant } from "@/types/design-system";

type FeatureCardProps = {
  description: string;
  icon: ReactNode;
  title: string;
  variant?: ComponentVariant;
};

export function FeatureCard({
  description,
  icon,
  title,
  variant = "primary",
}: FeatureCardProps) {
  return (
    <Card interactive className="h-full" variant="outline">
      <IconBox aria-hidden="true" variant={variant}>
        {icon}
      </IconBox>
      <Heading as="h3" className="mt-5" size="sm">
        {title}
      </Heading>
      <Paragraph className="mt-3">{description}</Paragraph>
    </Card>
  );
}
