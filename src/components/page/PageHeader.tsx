import {
  Breadcrumb,
  type BreadcrumbItem,
} from "@/components/navigation/Breadcrumb";
import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type PageHeaderProps = {
  breadcrumbs: readonly BreadcrumbItem[];
  description: string;
  eyebrow?: string;
  title: string;
};

export function PageHeader({
  breadcrumbs,
  description,
  eyebrow,
  title,
}: PageHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden bg-navy-950 py-14 text-white sm:py-18 lg:py-22">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-cyan-500/10 blur-[100px]"
      />
      <PageContainer>
        <Breadcrumb inverse items={breadcrumbs} />
        {eyebrow ? (
          <Badge className="mt-8 border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
            {eyebrow}
          </Badge>
        ) : null}
        <Heading as="h1" className="mt-5 max-w-4xl text-white" size="lg">
          {title}
        </Heading>
        <Paragraph className="mt-5 max-w-2xl text-slate-300" size="lg">
          {description}
        </Paragraph>
      </PageContainer>
    </header>
  );
}
