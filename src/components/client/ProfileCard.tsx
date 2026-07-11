import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { clientProfile } from "@/data/client-portal";

export function ProfileCard() {
  return (
    <Card className="p-6" interactive>
      <div className="flex items-center gap-4">
        <Avatar className="size-14" label={clientProfile.name} />
        <div>
          <Heading as="h2" size="sm">
            {clientProfile.name}
          </Heading>
          <Paragraph className="mt-1" size="sm">
            {clientProfile.email}
          </Paragraph>
        </div>
      </div>
      <dl className="mt-6 grid gap-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-content-muted">Empresa</dt>
          <dd className="font-semibold">{clientProfile.company}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-content-muted">Plano</dt>
          <dd className="font-semibold">{clientProfile.plan}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-content-muted">Segurança</dt>
          <dd className="font-semibold">{clientProfile.security}</dd>
        </div>
      </dl>
    </Card>
  );
}
