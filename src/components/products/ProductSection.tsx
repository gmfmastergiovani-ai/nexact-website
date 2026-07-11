import type { ReactNode } from "react";

import { PageContainer } from "@/components/page/PageContainer";
import { Section } from "@/components/ui/Section";

export function ProductSection({ children }: { children: ReactNode }) {
  return (
    <Section spacing="spacious">
      <PageContainer size="wide">{children}</PageContainer>
    </Section>
  );
}
