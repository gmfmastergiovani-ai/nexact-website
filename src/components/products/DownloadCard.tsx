import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ProductDownload } from "@/types/product";

type DownloadCardProps = {
  download: ProductDownload;
};

export function DownloadCard({ download }: DownloadCardProps) {
  return (
    <Card className="flex h-full flex-col p-6" interactive={download.available}>
      <Heading as="h3" size="sm">
        {download.label}
      </Heading>
      <Paragraph className="mt-3 flex-1" size="sm">
        {download.note}
      </Paragraph>
      <Button
        aria-disabled={!download.available}
        className="mt-6 w-full"
        disabled
        size="sm"
        variant={download.available ? "primary" : "outline"}
      >
        {download.available ? "Download em breve" : "Indisponível"}
      </Button>
    </Card>
  );
}
