import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";

type InfoCardProps = {
  description: string;
  icon?: ReactNode;
  title: string;
};

export function InfoCard({ description, icon, title }: InfoCardProps) {
  return (
    <Card className="h-full" interactive>
      {icon ? <IconBox>{icon}</IconBox> : null}
      <Heading as="h3" className={icon ? "mt-5" : undefined} size="sm">
        {title}
      </Heading>
      <Paragraph className="mt-3">{description}</Paragraph>
    </Card>
  );
}
