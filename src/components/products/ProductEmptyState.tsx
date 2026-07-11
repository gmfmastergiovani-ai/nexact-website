import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type ProductEmptyStateProps = { onReset: () => void };

export function ProductEmptyState({ onReset }: ProductEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <span
        aria-hidden="true"
        className="mx-auto grid size-14 place-items-center rounded-full bg-slate-100 text-2xl"
      >
        ⌕
      </span>
      <Heading as="h2" className="mt-5" size="sm">
        Nenhum produto encontrado
      </Heading>
      <Paragraph className="mx-auto mt-3 max-w-md">
        Ajuste os filtros ou limpe a pesquisa para visualizar novamente o
        catálogo.
      </Paragraph>
      <Button className="mt-6" onClick={onReset} variant="outline">
        Limpar filtros
      </Button>
    </div>
  );
}
