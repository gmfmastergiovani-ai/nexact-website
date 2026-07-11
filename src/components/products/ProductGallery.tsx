import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { Product } from "@/types/product";

type ProductGalleryProps = {
  product: Product;
};

export function ProductGallery({ product }: ProductGalleryProps) {
  return (
    <div>
      <Heading as="h2" size="md">
        Capturas de tela
      </Heading>
      <Paragraph className="mt-3">
        Espaços visuais preparados para screenshots, vídeos e demonstrações
        reais em etapas futuras.
      </Paragraph>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {product.gallery.map((screenshot, index) => (
          <figure
            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-soft"
            key={screenshot.caption}
          >
            <div className="relative aspect-[4/3] overflow-hidden bg-navy-950">
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-brand-500/30 via-cyan-400/10 to-white/5"
              />
              <div className="absolute inset-6 rounded-xl border border-white/10 bg-white/[0.06] p-5 shadow-inset">
                <div className="h-3 w-24 rounded-full bg-cyan-300/50" />
                <div className="mt-8 space-y-3">
                  <div className="h-8 rounded-lg bg-white/10" />
                  <div className="h-8 w-4/5 rounded-lg bg-white/10" />
                  <div className="h-8 w-2/3 rounded-lg bg-white/10" />
                </div>
                <div className="absolute bottom-5 right-5 grid size-12 place-items-center rounded-full bg-white/10 text-sm font-bold text-cyan-200">
                  0{index + 1}
                </div>
              </div>
            </div>
            <figcaption className="p-5">
              <p className="font-semibold text-content-primary">
                {screenshot.caption}
              </p>
              <p className="mt-1 text-sm text-content-muted">
                {screenshot.alt}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
