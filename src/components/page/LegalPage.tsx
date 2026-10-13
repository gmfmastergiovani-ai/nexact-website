import { PageContainer } from "@/components/page/PageContainer";
import { PageHeader } from "@/components/page/PageHeader";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { Section } from "@/components/ui/Section";

type LegalSection = { body: string; title: string };

type LegalPageProps = {
  description: string;
  lastUpdated?: string;
  sections: readonly LegalSection[];
  title: string;
};

export function LegalPage({
  description,
  lastUpdated = "2 de julho de 2026",
  sections,
  title,
}: LegalPageProps) {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: title }]}
        title={title}
        description={description}
        eyebrow="Informações legais"
      />
      <Section spacing="spacious">
        <PageContainer size="narrow">
          <p className="mb-10 text-sm font-medium text-content-muted">
            Última atualização: {lastUpdated}
          </p>
          <div className="space-y-10">
            {sections.map((section) => (
              <section key={section.title}>
                <Heading as="h2" size="sm">
                  {section.title}
                </Heading>
                <Paragraph className="mt-4">{section.body}</Paragraph>
              </section>
            ))}
          </div>
        </PageContainer>
      </Section>
    </>
  );
}
