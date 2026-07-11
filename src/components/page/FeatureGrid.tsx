import type { ReactNode } from "react";

import { InfoCard } from "@/components/page/InfoCard";

export type FeatureGridItem = {
  description: string;
  icon?: ReactNode;
  title: string;
};

type FeatureGridProps = {
  items: readonly FeatureGridItem[];
};

export function FeatureGrid({ items }: FeatureGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <InfoCard {...item} key={item.title} />
      ))}
    </div>
  );
}
