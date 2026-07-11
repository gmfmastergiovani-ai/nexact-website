import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { cn } from "@/lib/cn";

type SectionTitleProps = {
  align?: "left" | "center";
  description: string;
  eyebrow: string;
  title: string;
};

export function SectionTitle({
  align = "left",
  description,
  eyebrow,
  title,
}: SectionTitleProps) {
  return (
    <div
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}
    >
      <Badge>{eyebrow}</Badge>
      <Heading className="mt-5">{title}</Heading>
      <Paragraph className="mt-4" size="lg">
        {description}
      </Paragraph>
    </div>
  );
}
