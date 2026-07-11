import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type ClientPageHeaderProps = {
  description: string;
  eyebrow?: string;
  title: string;
};

export function ClientPageHeader({
  description,
  eyebrow = "Portal do Cliente",
  title,
}: ClientPageHeaderProps) {
  return (
    <header className="mb-8">
      <Badge>{eyebrow}</Badge>
      <Heading as="h1" className="mt-4" size="lg">
        {title}
      </Heading>
      <Paragraph className="mt-4 max-w-3xl" size="lg">
        {description}
      </Paragraph>
    </header>
  );
}
