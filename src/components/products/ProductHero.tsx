import { PageHero } from "@/components/page/PageHero";

export function ProductHero() {
  return (
    <PageHero
      breadcrumbs={[{ label: "Produtos" }]}
      eyebrow="Catálogo NEXACT"
      title="Ecossistema Fácil para rotinas, operações e gestão."
      description="Conheça os aplicativos individuais, os pacotes Fácil Life e Fácil Pro, os ecossistemas Fácil Plus, Fácil Max e Fácil 360, e o serviço Fácil One."
      illustration={
        <div
          aria-hidden="true"
          className="mx-auto grid max-w-sm grid-cols-2 gap-3"
        >
          {["Fácil Life", "Fácil Pro", "Fácil One", "Fácil 360"].map(
            (name, index) => (
              <div
                className={`rounded-xl border border-white/10 bg-white/[0.05] p-4 shadow-inset transition duration-500 ${index % 2 ? "translate-y-5" : ""}`}
                key={name}
              >
                <div className="size-9 rounded-lg bg-gradient-to-br from-brand-500/30 to-cyan-400/20" />
                <p className="mt-4 text-sm font-semibold text-white">{name}</p>
                <div className="mt-2 h-1.5 w-16 rounded-full bg-white/10" />
              </div>
            ),
          )}
        </div>
      }
    />
  );
}
