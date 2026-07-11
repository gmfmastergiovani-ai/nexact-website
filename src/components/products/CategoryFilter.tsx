import { cn } from "@/lib/cn";
import type { ProductCategory } from "@/types/product";

type CategoryFilterProps = {
  categories: readonly ProductCategory[];
  onChange: (category: ProductCategory | "all") => void;
  value: ProductCategory | "all";
};

export function CategoryFilter({
  categories,
  onChange,
  value,
}: CategoryFilterProps) {
  return (
    <div
      aria-label="Filtrar por categoria"
      className="flex gap-2 overflow-x-auto pb-2"
      role="group"
    >
      <button
        aria-pressed={value === "all"}
        className={cn(
          "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-cyan-500",
          value === "all"
            ? "border-navy-900 bg-navy-900 text-white"
            : "border-slate-200 bg-white text-content-secondary hover:border-brand-200 hover:text-brand-700",
        )}
        onClick={() => onChange("all")}
        type="button"
      >
        Todas
      </button>
      {categories.map((category) => (
        <button
          aria-pressed={value === category}
          className={cn(
            "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition focus-visible:outline-cyan-500",
            value === category
              ? "border-navy-900 bg-navy-900 text-white"
              : "border-slate-200 bg-white text-content-secondary hover:border-brand-200 hover:text-brand-700",
          )}
          key={category}
          onClick={() => onChange(category)}
          type="button"
        >
          {category}
        </button>
      ))}
    </div>
  );
}
