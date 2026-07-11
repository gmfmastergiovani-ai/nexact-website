import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ClientDownload } from "@/data/client-portal";

type DownloadCardProps = {
  download: ClientDownload;
};

export function DownloadCard({ download }: DownloadCardProps) {
  return (
    <Card className="p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <Heading as="h2" size="sm">
          {download.platform}
        </Heading>
        <Badge
          variant={download.status === "Disponível" ? "success" : "outline"}
        >
          {download.status}
        </Badge>
      </div>
      <Paragraph className="mt-3" size="sm">
        {download.app} · v{download.version}
      </Paragraph>
      <Button className="mt-6 w-full" disabled size="sm">
        Download preparado
      </Button>
    </Card>
  );
}
