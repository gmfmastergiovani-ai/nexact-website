import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ProductUpdate } from "@/types/product";

type VersionTimelineProps = {
  updates: readonly ProductUpdate[];
};

export function VersionTimeline({ updates }: VersionTimelineProps) {
  return (
    <div>
      <Heading as="h2" size="md">
        Histórico de versões
      </Heading>
      <Paragraph className="mt-3">
        Timeline preparada para changelog automático em integrações futuras.
      </Paragraph>
      <ol className="mt-8 space-y-5">
        {updates.map((update) => (
          <li
            className="relative pl-8"
            key={`${update.version}-${update.date}`}
          >
            <span
              aria-hidden="true"
              className="absolute left-0 top-1.5 size-3 rounded-full bg-brand-600 ring-4 ring-brand-100"
            />
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="outline">v{update.version}</Badge>
                <time className="text-sm text-content-muted">
                  {update.date}
                </time>
              </div>
              <Heading as="h3" className="mt-4" size="sm">
                {update.title}
              </Heading>
              <Paragraph className="mt-2">{update.description}</Paragraph>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
