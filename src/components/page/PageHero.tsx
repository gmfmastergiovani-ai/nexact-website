import type { ReactNode } from "react";

import {
  Breadcrumb,
  type BreadcrumbItem,
} from "@/components/navigation/Breadcrumb";
import { PageContainer } from "@/components/page/PageContainer";
import { Badge } from "@/components/ui/Badge";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";

type PageHeroProps = {
  action?: ReactNode;
  breadcrumbs: readonly BreadcrumbItem[];
  description: string;
  eyebrow: string;
  illustration?: ReactNode;
  title: string;
};

export function PageHero({
  action,
  breadcrumbs,
  description,
  eyebrow,
  illustration,
  title,
}: PageHeroProps) {
  return (
    <header className="relative isolate overflow-hidden bg-[radial-gradient(circle_at_84%_8%,rgba(6,182,212,0.16),transparent_30%),linear-gradient(180deg,#071426_0%,#08172a_70%,#071426_100%)] py-14 text-white sm:py-18 lg:py-22">
      <div
        aria-hidden="true"
        className="surface-grid absolute inset-0 -z-20 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute -right-32 top-0 -z-10 size-[28rem] rounded-full bg-brand-500/15 blur-[110px]"
      />
      <PageContainer>
        <Breadcrumb inverse items={breadcrumbs} />
        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <Badge className="border-cyan-400/20 bg-cyan-400/10 text-cyan-300">
              {eyebrow}
            </Badge>
            <Heading as="h1" className="mt-5 break-words text-white" size="lg">
              {title}
            </Heading>
            <Paragraph className="mt-5 max-w-2xl text-slate-300" size="lg">
              {description}
            </Paragraph>
            {action ? <div className="mt-8">{action}</div> : null}
          </div>
          {illustration ? (
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-4 shadow-[0_28px_90px_-50px_rgba(6,182,212,0.65)] backdrop-blur">
              {illustration}
            </div>
          ) : null}
        </div>
      </PageContainer>
    </header>
  );
}
