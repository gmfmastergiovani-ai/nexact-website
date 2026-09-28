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
      id="nexactcad"
      spacing="spacious"
    >
      <Container>
        <MotionReveal>
          <SectionIntro
            eyebrow="Portfólio NEXACT"
            title="Produtos em diferentes estágios, apresentados com transparência."
            description="O NexactCAD está em 3D Early Access e recebe o destaque deste lançamento. Os demais produtos seguem com seu estágio atual claramente identificado."
          />
        </MotionReveal>
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {landingContent.products.map((product, index) => (
            <MotionReveal
              className={index === 0 ? "lg:col-span-2" : ""}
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
                  <div className="flex flex-wrap justify-end gap-2">
                    <Badge variant="outline">{product.tag}</Badge>
                    <Badge
                      variant={
                        product.status === "EARLY ACCESS"
                          ? "primary"
                          : "secondary"
                      }
                    >
                      {product.status}
                    </Badge>
                  </div>
                </div>
                <Heading as="h3" className="mt-8" size="sm">
                  {product.title}
                </Heading>
                <Paragraph className="mt-3 min-h-20">
                  {product.description}
                </Paragraph>
                <LinkButton
                  className="mt-6 px-0 hover:bg-transparent"
                  href={product.href}
                  size="sm"
                  variant="ghost"
                >
                  {product.title === "NexactCAD"
                    ? "Conhecer o Early Access"
                    : "Saiba mais"}{" "}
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
