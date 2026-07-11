import Link from "next/link";

import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { Paragraph } from "@/components/ui/Paragraph";
import type { AdminModule } from "@/data/admin";

type AdminModuleCardProps = {
  module: AdminModule;
};

export function AdminModuleCard({ module }: AdminModuleCardProps) {
  return (
    <Card className="flex h-full flex-col p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <IconBox>
          <LineIcon className="size-5" name={module.icon} />
        </IconBox>
        <Badge variant={module.status === "Atenção" ? "danger" : "outline"}>
          {module.status}
        </Badge>
      </div>
      <Heading as="h2" className="mt-5" size="sm">
        {module.label}
      </Heading>
      <Paragraph className="mt-2 flex-1" size="sm">
        {module.description}
      </Paragraph>
      <Link
        className="mt-5 text-sm font-bold text-brand-700 hover:text-brand-900"
        href={module.href}
      >
        Abrir módulo →
      </Link>
    </Card>
  );
}
