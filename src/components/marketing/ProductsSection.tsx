import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Container } from "@/components/ui/Container";
import { Heading } from "@/components/ui/Heading";
import { IconBox } from "@/components/ui/IconBox";
import { LinkButton } from "@/components/ui/LinkButton";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";
import { landingContent } from "@/data/landing";

import { LineIcon } from "./LineIcon";
import { MotionReveal } from "./MotionReveal";
import { SectionIntro } from "./SectionIntro";

const accentStyles = {
  blue: "from-brand-600/10 to-brand-50",
  cyan: "from-cyan-500/10 to-cyan-50",
  green: "from-success-600/10 to-success-50",
};

export function ProductsSection() {
  return (
    <Section
      className="bg-white [background-image:radial-gradient(circle_at_10%_10%,rgba(37,99,235,0.06),transparent_30%)]"
      id="produtos"
      spacing="spacious"
    >
      <Container>
        <MotionReveal>
          <SectionIntro
            eyebrow="Produtos NEXACT"
            title="O Ecossistema Fácil em aplicativos, pacotes e serviço."
            description="Comece com aplicativos individuais, evolua para Fácil Life, Fácil Pro, Fácil Plus, Fácil Max ou Fácil 360, e conecte tudo com o serviço Fácil One."
          />
        </MotionReveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-6">
          {landingContent.products.map((product, index) => (
            <MotionReveal
              className={index < 2 ? "lg:col-span-3" : "lg:col-span-2"}
              delay={index * 0.06}
              key={product.title}
            >
              <Card
                className={`group relative h-full overflow-hidden bg-gradient-to-br ${accentStyles[product.accent]} p-7`}
                interactive
              >
                <div
                  aria-hidden="true"
                  className="absolute -right-12 -top-12 size-36 rounded-full border border-current opacity-[0.04] transition duration-500 group-hover:scale-125"
                />
                <div className="flex items-start justify-between gap-4">
                  <IconBox
                    variant={product.accent === "green" ? "success" : "primary"}
                  >
                    <LineIcon className="size-6" name={product.icon} />
                  </IconBox>
                  <Badge variant="outline">{product.tag}</Badge>
                </div>
                <Heading as="h3" className="mt-8" size="sm">
                  {product.title}
                </Heading>
                <Paragraph className="mt-3 min-h-20">
                  {product.description}
                </Paragraph>
                <LinkButton
                  className="mt-6 px-0 hover:bg-transparent"
                  href="/produtos"
                  size="sm"
                  variant="ghost"
                >
                  Saiba mais{" "}
                  <span
                    aria-hidden="true"
                    className="transition group-hover:translate-x-1"
                  >
                    →
                  </span>
                </LinkButton>
              </Card>
            </MotionReveal>
          ))}
        </div>
      </Container>
    </Section>
  );
}
