import { LineIcon } from "@/components/marketing/LineIcon";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { IconBox } from "@/components/ui/IconBox";
import type { AdminMetric } from "@/data/admin";

type AdminMetricCardProps = {
  metric: AdminMetric;
};

const toneVariant = {
  brand: "primary",
  danger: "danger",
  success: "success",
  warning: "secondary",
} as const;

export function AdminMetricCard({ metric }: AdminMetricCardProps) {
  return (
    <Card className="p-6" interactive>
      <div className="flex items-start justify-between gap-4">
        <IconBox>
          <LineIcon className="size-5" name={metric.icon} />
        </IconBox>
        <Badge variant={toneVariant[metric.tone]}>{metric.delta}</Badge>
      </div>
      <p className="mt-5 text-sm font-medium text-content-muted">
        {metric.label}
      </p>
      <p className="mt-2 font-display text-3xl font-bold tracking-[-0.035em] text-content-primary">
        {metric.value}
      </p>
    </Card>
  );
}
