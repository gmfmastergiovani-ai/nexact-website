import { Card } from "@/components/ui/Card";
import { Switch } from "@/components/ui/Switch";

type SettingsPanelProps = {
  items: readonly string[];
  title: string;
};

export function SettingsPanel({ items, title }: SettingsPanelProps) {
  return (
    <Card className="p-6">
      <h2 className="text-lg font-bold text-content-primary">{title}</h2>
      <div className="mt-5 divide-y divide-slate-200">
        {items.map((item, index) => (
          <div
            className="flex items-center justify-between gap-4 py-4"
            key={item}
          >
            <span className="text-sm font-medium text-content-secondary">
              {item}
            </span>
            <Switch checked={index % 2 === 0} aria-label={item} />
          </div>
        ))}
      </div>
    </Card>
  );
}
