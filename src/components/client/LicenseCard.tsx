import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ClientLicense } from "@/data/client-portal";

type LicenseCardProps = {
  license: ClientLicense;
};

export function LicenseCard({ license }: LicenseCardProps) {
  return (
    <Card className="p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <Heading as="h2" size="sm">
          {license.plan}
        </Heading>
        <Badge variant={license.status === "Ativa" ? "success" : "outline"}>
          {license.status}
        </Badge>
      </div>
      <Paragraph className="mt-3" size="sm">
        Validade: {license.validUntil} · {license.devices}
      </Paragraph>
      <ul className="mt-5 space-y-2 text-sm text-content-secondary">
        {license.history.map((item) => (
          <li className="flex gap-2" key={item}>
            <span aria-hidden="true" className="text-brand-700">
              ✓
            </span>
            {item}
          </li>
        ))}
      </ul>
    </Card>
  );
}
