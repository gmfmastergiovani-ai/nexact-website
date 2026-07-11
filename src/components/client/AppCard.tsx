import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ClientApp } from "@/data/client-portal";

type AppCardProps = {
  app: ClientApp;
};

export function AppCard({ app }: AppCardProps) {
  return (
    <Card className="flex h-full flex-col p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <IconBox>
          <LineIcon className="size-5" name={app.icon} />
        </IconBox>
        <Badge variant={app.status === "Ativo" ? "success" : "primary"}>
          {app.status}
        </Badge>
      </div>
      <Heading as="h2" className="mt-5" size="sm">
        {app.name}
      </Heading>
      <Paragraph className="mt-2 flex-1" size="sm">
        v{app.version} · {app.license} · Atualizado em {app.lastUpdated}
      </Paragraph>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <LinkButton href={`/produtos/${app.slug}`} size="sm" variant="outline">
          Detalhes
        </LinkButton>
        <Button disabled size="sm">
          Download
        </Button>
      </div>
    </Card>
  );
}
