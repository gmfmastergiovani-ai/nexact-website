"use client";

import { useMemo, useState } from "react";

import { CategoryFilter } from "@/components/products/CategoryFilter";
import { ProductEmptyState } from "@/components/products/ProductEmptyState";
import { ProductGrid } from "@/components/products/ProductGrid";
import { SearchBar } from "@/components/products/SearchBar";
import { Button } from "@/components/ui/Button";
import type {
  Product,
  ProductCategory,
  ProductSort,
  ProductStatus,
  SupportedSystem,
} from "@/types/product";
import {
  productCategories,
  productStatuses,
  supportedSystems,
} from "@/types/product";

const PAGE_SIZE = 6;

type ProductCatalogProps = { products: readonly Product[] };

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");
}

export function ProductCatalog({ products }: ProductCatalogProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [status, setStatus] = useState<ProductStatus | "all">("all");
  const [system, setSystem] = useState<SupportedSystem | "all">("all");
  const [sort, setSort] = useState<ProductSort>("recent");
  const [page, setPage] = useState(1);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = normalize(query.trim());
    return [...products]
      .filter((product) => {
        const searchable = normalize(
          [
            product.name,
            product.shortName,
            product.shortDescription,
            product.longDescription,
            product.category,
            ...product.tags,
          ].join(" "),
        );
        return (
          (!normalizedQuery || searchable.includes(normalizedQuery)) &&
          (category === "all" || product.category === category) &&
          (status === "all" || product.status === status) &&
          (system === "all" || product.supportedSystems.includes(system))
        );
      })
      .sort((a, b) => {
        if (sort === "popular") return b.popularity - a.popularity;
        if (sort === "name") return a.name.localeCompare(b.name, "pt-BR");
        if (sort === "category")
          return (
            a.category.localeCompare(b.category, "pt-BR") || a.order - b.order
          );
        return (
          new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
        );
      });
  }, [products, query, category, status, system, sort]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const visibleProducts = filteredProducts.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function resetPageAnd(action: () => void) {
    action();
    setPage(1);
  }
  function resetFilters() {
    setQuery("");
    setCategory("all");
    setStatus("all");
    setSystem("all");
    setSort("recent");
    setPage(1);
  }

  const selectClasses =
    "min-h-12 rounded-md border border-slate-300 bg-white px-3.5 text-sm font-medium text-content-primary shadow-xs transition hover:border-slate-400 focus:border-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100";

  return (
    <div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 xl:flex-row">
          <SearchBar
            onChange={(value) => resetPageAnd(() => setQuery(value))}
            value={query}
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:flex">
            <label className="sr-only" htmlFor="system-filter">
              Sistema operacional
            </label>
            <select
              className={selectClasses}
              id="system-filter"
              onChange={(event) =>
                resetPageAnd(() =>
                  setSystem(event.target.value as SupportedSystem | "all"),
                )
              }
              value={system}
            >
              <option value="all">Todos os sistemas</option>
              {supportedSystems.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="status-filter">
              Status
            </label>
            <select
              className={selectClasses}
              id="status-filter"
              onChange={(event) =>
                resetPageAnd(() =>
                  setStatus(event.target.value as ProductStatus | "all"),
                )
              }
              value={status}
            >
              <option value="all">Todos os status</option>
              {productStatuses.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="sort-products">
              Ordenar produtos
            </label>
            <select
              className={selectClasses}
              id="sort-products"
              onChange={(event) =>
                resetPageAnd(() => setSort(event.target.value as ProductSort))
              }
              value={sort}
            >
              <option value="recent">Mais recentes</option>
              <option value="popular">Mais populares</option>
              <option value="name">Nome</option>
              <option value="category">Categoria</option>
            </select>
          </div>
        </div>
        <div className="mt-5 border-t border-slate-200 pt-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-content-muted">
            Categorias
          </p>
          <CategoryFilter
            categories={productCategories}
            onChange={(value) => resetPageAnd(() => setCategory(value))}
            value={category}
          />
        </div>
      </div>

      <div className="mb-6 mt-8 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-content-secondary">
          <strong className="text-content-primary">
            {filteredProducts.length}
          </strong>{" "}
          {filteredProducts.length === 1
            ? "produto encontrado"
            : "produtos encontrados"}
        </p>
        {query || category !== "all" || status !== "all" || system !== "all" ? (
          <Button onClick={resetFilters} size="sm" variant="ghost">
            Limpar filtros
          </Button>
        ) : null}
      </div>

      {visibleProducts.length ? (
        <ProductGrid products={visibleProducts} />
      ) : (
        <ProductEmptyState onReset={resetFilters} />
      )}

      <nav
        aria-label="Paginação do catálogo"
        className="mt-10 flex items-center justify-center gap-3"
      >
        <Button
          disabled={safePage <= 1}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          size="sm"
          variant="outline"
        >
          Anterior
        </Button>
        <span className="text-sm font-medium text-content-secondary">
          Página {safePage} de {totalPages}
        </span>
        <Button
          disabled={safePage >= totalPages}
          onClick={() =>
            setPage((current) => Math.min(totalPages, current + 1))
          }
          size="sm"
          variant="outline"
        >
          Próxima
        </Button>
      </nav>
    </div>
  );
}
