import { cn } from "@/lib/cn";
import type { ProductStatus } from "@/types/product";

const statusStyles: Record<ProductStatus, string> = {
  Disponível: "border-success-100 bg-success-50 text-success-700",
  Beta: "border-brand-200 bg-brand-50 text-brand-700",
  "Em breve": "border-warning-100 bg-warning-50 text-warning-700",
  Preview: "border-cyan-100 bg-cyan-50 text-cyan-700",
  Planejado: "border-slate-200 bg-slate-100 text-slate-600",
};

type StatusBadgeProps = { className?: string; status: ProductStatus };

export function StatusBadge({ className, status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold",
        statusStyles[status],
        className,
      )}
    >
      {status}
    </span>
  );
}
