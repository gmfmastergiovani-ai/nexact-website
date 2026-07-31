import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import type { DeveloperEndpoint } from "@/data/developer-portal";

type EndpointCardProps = {
  endpoint: DeveloperEndpoint;
};

const methodVariant = {
  DELETE: "danger",
  GET: "primary",
  PATCH: "secondary",
  POST: "success",
} as const;

export function EndpointCard({ endpoint }: EndpointCardProps) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={methodVariant[endpoint.method]}>
          {endpoint.method}
        </Badge>
        <Badge variant="outline">{endpoint.category}</Badge>
      </div>
      <Heading as="h3" className="mt-4 font-mono" size="sm">
        {endpoint.url}
      </Heading>
      <p className="mt-3 text-sm text-content-secondary">
        {endpoint.description}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <p className="text-content-tertiary text-xs font-black uppercase tracking-[0.2em]">
            Parâmetros
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-content-secondary">
            {endpoint.parameters.map((parameter) => (
              <li key={parameter}>{parameter}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-content-tertiary text-xs font-black uppercase tracking-[0.2em]">
            Resposta
          </p>
          <p className="mt-2 text-sm text-content-secondary">
            {endpoint.response}
          </p>
          <p className="text-content-tertiary mt-2 text-xs">
            HTTP: {endpoint.statusCodes.join(", ")}
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs text-cyan-100">
          {endpoint.successExample}
        </pre>
        <pre className="overflow-x-auto rounded-2xl bg-slate-950 p-4 text-xs text-rose-100">
          {endpoint.errorExample}
        </pre>
      </div>
    </Card>
  );
}
