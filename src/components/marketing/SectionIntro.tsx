import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { cn } from "@/lib/cn";

type SectionIntroProps = {
  align?: "left" | "center";
  description: string;
  eyebrow: string;
  inverse?: boolean;
  title: string;
};

export function SectionIntro({
  align = "left",
  description,
  eyebrow,
  inverse = false,
  title,
}: SectionIntroProps) {
  return (
    <div
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}
    >
      <Badge
        className={cn(
          inverse && "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
        )}
      >
        {eyebrow}
      </Badge>
      <Heading className={cn("mt-5", inverse && "text-white")}>{title}</Heading>
      <Paragraph className={cn("mt-4", inverse && "text-slate-300")} size="lg">
        {description}
      </Paragraph>
    </div>
  );
}
