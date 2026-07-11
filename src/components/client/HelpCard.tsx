import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type HelpCardProps = {
  description: string;
  title: string;
};

export function HelpCard({ description, title }: HelpCardProps) {
  return (
    <Card className="p-6" interactive>
      <Heading as="h2" size="sm">
        {title}
      </Heading>
      <Paragraph className="mt-3" size="sm">
        {description}
      </Paragraph>
    </Card>
  );
}
