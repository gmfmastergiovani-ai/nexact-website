import type { ReactNode } from "react";

import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type DashboardCardProps = {
  description: string;
  icon?: ReactNode;
  title: string;
  value: string;
};

export function DashboardCard({
  description,
  icon,
  title,
  value,
}: DashboardCardProps) {
  return (
    <Card className="p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-content-muted">{title}</p>
          <Heading as="p" className="mt-2" size="sm">
            {value}
          </Heading>
        </div>
        {icon ? <div className="text-brand-700">{icon}</div> : null}
      </div>
      <Paragraph className="mt-4" size="sm">
        {description}
      </Paragraph>
    </Card>
  );
}
