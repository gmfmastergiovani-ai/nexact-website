"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import { Button } from "@/components/ui/Button";
import { toolCategories } from "@/modules/tools/catalog/categories";
import { useNxtLocalState } from "@/modules/tools/framework/useNxtLocalState";

import { ToolCard } from "./ToolCard";
import type { ToolDefinition, ToolStatus } from "./types";

type ToolCatalogProps = {
  initialCategory?: string;
  tools: readonly ToolDefinition[];
};

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function ToolCatalog({ initialCategory, tools }: ToolCatalogProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<ToolStatus | "all">("all");
  const [scope, setScope] = useState<"all" | "favorites">("all");
  const [workspaceNotice, setWorkspaceNotice] = useState("");
  const {
    clearAll,
    clearHistory,
    clearPreferences,
    state: workspace,
    toggleFavorite,
    updatePreferences,
  } = useNxtLocalState();
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalize(deferredQuery.trim());
  const favoriteSlugs = useMemo(
    () => new Set(workspace.favorites),
    [workspace.favorites],
  );
  const toolBySlug = useMemo(
    () => new Map(tools.map((tool) => [tool.slug, tool])),
    [tools],
  );
  const recentTools = initialCategory
    ? []
    : workspace.recent.flatMap((item) => {
        const tool = toolBySlug.get(item.toolSlug);
        return tool ? [{ ...item, tool }] : [];
      });
  const visibleTools = tools.filter((tool) => {
    const searchable = normalize(
      [tool.id, tool.name, tool.summary, tool.category, ...tool.tags].join(" "),
    );
    return (
      (!normalizedQuery || searchable.includes(normalizedQuery)) &&
      (status === "all" || tool.status === status) &&
      (scope === "all" || favoriteSlugs.has(tool.slug))
    );
  });

  function resetFilters() {
    setQuery("");
    setStatus("all");
    setScope("all");
  }

  return (
    <div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <div>
            <label className="sr-only" htmlFor="nxt-tool-search">
              Buscar ferramenta por nome, código ou finalidade
            </label>
            <input
              className="min-h-12 w-full rounded-md border border-slate-300 bg-white px-4 text-base text-content-primary shadow-xs transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
              id="nxt-tool-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar por nome, código ou finalidade…"
              type="search"
              value={query}
            />
          </div>
          <div>
            <label className="sr-only" htmlFor="nxt-status-filter">
              Filtrar por status
            </label>
            <select
              className="min-h-12 w-full rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-content-primary shadow-xs focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 md:w-44"
              id="nxt-status-filter"
              onChange={(event) =>
                setStatus(event.target.value as ToolStatus | "all")
              }
              value={status}
            >
              <option value="all">Todos os status</option>
              <option value="available">Disponível</option>
              <option value="coming-soon">Em breve</option>
              <option value="planned">Planejada</option>
            </select>
          </div>
        </div>
        <nav
          aria-label="Categorias do NEXACT Tools"
          className="mt-5 border-t border-slate-200 pt-5"
        >
          <ul className="flex gap-2 overflow-x-auto pb-2">
            <li>
              <Link
                aria-current={!initialCategory ? "page" : undefined}
                className={`inline-flex shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${!initialCategory ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-content-secondary hover:border-brand-200 hover:text-brand-700"}`}
                href="/tools"
              >
                Todas
              </Link>
            </li>
            {toolCategories.map((category) => (
              <li key={category.slug}>
                <Link
                  aria-current={
                    initialCategory === category.slug ? "page" : undefined
                  }
                  className={`inline-flex shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${initialCategory === category.slug ? "border-navy-900 bg-navy-900 text-white" : "border-slate-200 bg-white text-content-secondary hover:border-brand-200 hover:text-brand-700"}`}
                  href={`/tools/categoria/${category.slug}`}
                >
                  {category.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-3 grid gap-4 border-t border-slate-200 pt-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-sm font-bold text-content-primary">
              Workspace local
            </p>
            <p className="mt-1 max-w-2xl text-sm text-content-secondary">
              Favoritos, ferramentas usadas e aparência ficam somente neste
              navegador. Entradas, arquivos e resultados nunca entram aqui.
            </p>
            <div
              aria-label="Escopo do catálogo"
              className="mt-3 flex flex-wrap gap-2"
              role="group"
            >
              <button
                aria-pressed={scope === "all"}
                className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${scope === "all" ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-content-secondary hover:border-brand-300 hover:text-brand-700"}`}
                onClick={() => setScope("all")}
                type="button"
              >
                Todas
              </button>
              <button
                aria-pressed={scope === "favorites"}
                className={`min-h-10 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500 ${scope === "favorites" ? "border-navy-900 bg-navy-900 text-white" : "border-slate-300 bg-white text-content-secondary hover:border-brand-300 hover:text-brand-700"}`}
                onClick={() => setScope("favorites")}
                type="button"
              >
                Favoritas (
                {tools.filter((tool) => favoriteSlugs.has(tool.slug)).length})
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm font-semibold text-content-primary">
              Exibição
              <select
                className="mt-1 block min-h-10 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
                onChange={(event) => {
                  updatePreferences({
                    catalogDensity: event.target.value as
                      "comfortable" | "compact",
                  });
                  setWorkspaceNotice(
                    "Preferência de exibição salva localmente.",
                  );
                }}
                value={workspace.preferences.catalogDensity}
              >
                <option value="comfortable">Confortável</option>
                <option value="compact">Compacta</option>
              </select>
            </label>
            {workspace.preferences.catalogDensity !== "comfortable" ? (
              <Button
                onClick={() => {
                  clearPreferences();
                  setWorkspaceNotice("Preferências locais redefinidas.");
                }}
                size="sm"
                variant="ghost"
              >
                Redefinir preferência
              </Button>
            ) : null}
          </div>
          <details className="lg:col-span-2">
            <summary className="cursor-pointer rounded-sm text-sm font-semibold text-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500">
              Gerenciar dados locais do NXT
            </summary>
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-lg bg-slate-50 p-3">
              <p className="mr-auto text-sm text-content-secondary">
                A limpeza afeta somente favoritos, recentes e aparência do
                NEXACT Tools neste navegador.
              </p>
              <Button
                onClick={() => {
                  clearAll();
                  setScope("all");
                  setWorkspaceNotice("Dados locais do NXT removidos.");
                }}
                size="sm"
                variant="outline"
              >
                Limpar dados locais do NXT
              </Button>
            </div>
          </details>
          <p aria-live="polite" className="sr-only" role="status">
            {workspaceNotice}
          </p>
        </div>
      </div>

      {recentTools.length ? (
        <section
          aria-labelledby="nxt-recent-title"
          className="mt-8 rounded-xl border border-brand-100 bg-brand-50/60 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2
                className="text-lg font-bold text-content-primary"
                id="nxt-recent-title"
              >
                Usadas recentemente
              </h2>
              <p className="mt-1 text-sm text-content-secondary">
                Até dez ferramentas, em ordem da execução válida mais recente.
              </p>
            </div>
            <Button
              onClick={() => {
                clearHistory();
                setWorkspaceNotice("Ferramentas recentes removidas.");
              }}
              size="sm"
              variant="ghost"
            >
              Limpar recentes
            </Button>
          </div>
          <ol className="mt-4 flex gap-2 overflow-x-auto pb-1">
            {recentTools.map(({ tool }) => (
              <li className="shrink-0" key={tool.slug}>
                <Link
                  className="inline-flex min-h-11 items-center rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-500"
                  href={`/tools/${tool.slug}`}
                >
                  {tool.name}
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-content-secondary">
          <strong className="text-content-primary">
            {visibleTools.length}
          </strong>{" "}
          {visibleTools.length === 1
            ? "ferramenta encontrada"
            : "ferramentas encontradas"}
        </p>
        {query || status !== "all" || scope !== "all" ? (
          <Button onClick={resetFilters} size="sm" variant="ghost">
            Limpar filtros
          </Button>
        ) : null}
      </div>

      {visibleTools.length ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleTools.map((tool) => (
            <ToolCard
              compact={workspace.preferences.catalogDensity === "compact"}
              favorite={favoriteSlugs.has(tool.slug)}
              key={tool.id}
              onToggleFavorite={toggleFavorite}
              tool={tool}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
          <h2 className="text-xl font-bold text-content-primary">
            {scope === "favorites"
              ? "Nenhuma ferramenta favorita neste filtro"
              : "Nenhuma ferramenta encontrada"}
          </h2>
          <p className="mt-2 text-content-secondary">
            {scope === "favorites"
              ? "Marque a estrela de uma ferramenta ou limpe os filtros para voltar ao catálogo."
              : "Ajuste a busca ou limpe os filtros para ver o catálogo planejado."}
          </p>
          <Button className="mt-5" onClick={resetFilters} variant="outline">
            Limpar filtros
          </Button>
        </div>
      )}
    </div>
  );
}
