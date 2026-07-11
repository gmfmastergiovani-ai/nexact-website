import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

export type TimelineItem = {
  description: string;
  title: string;
};

type TimelineProps = {
  items: readonly TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <ol className="relative space-y-8 border-l border-brand-200 pl-8">
      {items.map((item, index) => (
        <li className="relative" key={item.title}>
          <span className="absolute -left-[2.85rem] top-0 grid size-8 place-items-center rounded-full border border-brand-200 bg-white text-xs font-bold text-brand-700">
            {String(index + 1).padStart(2, "0")}
          </span>
          <Heading as="h3" size="sm">
            {item.title}
          </Heading>
          <Paragraph className="mt-2">{item.description}</Paragraph>
        </li>
      ))}
    </ol>
  );
}
