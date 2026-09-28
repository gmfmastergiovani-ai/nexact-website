import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { getToolCategory } from "@/modules/tools/catalog/categories";

import { ToolStatusBadge } from "./ToolStatusBadge";
import type { ToolDefinition } from "./types";

type ToolCardProps = {
  compact?: boolean;
  favorite?: boolean;
  onToggleFavorite?: (toolSlug: string) => void;
  tool: ToolDefinition;
};

export function ToolCard({
  compact = false,
  favorite = false,
  onToggleFavorite,
  tool,
}: ToolCardProps) {
  const category = getToolCategory(tool.category);

  return (
    <Card
      className={`flex h-full flex-col ${compact ? "p-4" : "p-5 sm:p-6"}`}
      interactive
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-brand-700">
          {tool.id}
        </span>
        <div className="flex items-center gap-2">
          <ToolStatusBadge status={tool.status} />
          {onToggleFavorite ? (
            <button
              aria-label={`${favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}: ${tool.name}`}
              aria-pressed={favorite}
              className="inline-flex size-9 items-center justify-center rounded-full border border-slate-200 bg-white text-lg leading-none text-brand-700 transition hover:border-brand-300 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
              onClick={() => onToggleFavorite(tool.slug)}
              title={
                favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"
              }
              type="button"
            >
              <span aria-hidden="true">{favorite ? "★" : "☆"}</span>
            </button>
          ) : null}
        </div>
      </div>
      <h3
        className={`${compact ? "mt-3 text-lg" : "mt-4 text-xl"} font-bold tracking-tight text-content-primary`}
      >
        <Link
          className="rounded-xs hover:text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-500"
          href={`/tools/${tool.slug}`}
        >
          {tool.name}
        </Link>
      </h3>
      <p
        className={`${compact ? "mt-2" : "mt-3"} flex-1 text-sm leading-relaxed text-content-secondary`}
      >
        {tool.summary}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Badge variant="outline">{category?.label}</Badge>
        {tool.firstWave ? <Badge>Primeira onda</Badge> : null}
      </div>
      <p className="mt-5 border-t border-slate-200 pt-4 text-sm font-semibold text-brand-700">
        {tool.status === "available"
          ? "Abrir ferramenta"
          : "Ver escopo e preparação"}{" "}
        <span aria-hidden="true">→</span>
      </p>
    </Card>
  );
}
