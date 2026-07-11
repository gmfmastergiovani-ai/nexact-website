import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import { aiCapabilities } from "@/data/admin";

export function AdminAIPanel() {
  return (
    <Card className="p-6">
      <Heading as="h2" size="sm">
        Núcleo de IA NEXACT
      </Heading>
      <Paragraph className="mt-3" size="sm">
        Camada de abstração preparada para múltiplos provedores de IA, sem
        acoplamento a um modelo único.
      </Paragraph>
      <div className="mt-6 grid gap-3 md:grid-cols-2">
        {aiCapabilities.map((capability) => (
          <div
            className="rounded-2xl border border-cyan-200 bg-cyan-50/60 p-4 text-sm font-semibold text-cyan-900"
            key={capability}
          >
            {capability}
          </div>
        ))}
      </div>
    </Card>
  );
}
