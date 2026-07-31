import type { Metadata } from "next";

import { DeveloperNav } from "@/components/developer/DeveloperNav";
import { PageHeader } from "@/components/page/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";

export const metadata: Metadata = {
  description:
    "Guia oficial de integração com o SDK interno da Plataforma NEXACT.",
  title: "SDK NEXACT",
};

const modules = [
  "auth",
  "licensing",
  "devices",
  "api",
  "featureFlags",
  "configurations",
  "sync",
  "cache",
  "downloads",
  "updates",
  "telemetry",
  "feedback",
] as const;

const example = `import { BrowserKeyValueStorage } from "@/platform/sync";
import { NexactSdk } from "@/sdk";

const nexact = new NexactSdk({
  baseUrl: "https://nexact.com.br",
  product: "nexactcad",
  version: "1.0.0",
  channel: "stable",
  storage: new BrowserKeyValueStorage(),
  getEncryptionSecret: () => platformKeychain.get("nexact-cache-key"),
}).start();

await nexact.auth.login({ email, password });
const access = await nexact.licensing.validate({ deviceFingerprint });
const incremental = await nexact.featureFlags.isEnabled("sync.incremental");`;

export default function DeveloperSdkPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[
          { href: "/", label: "Home" },
          { href: "/desenvolvedores", label: "Desenvolvedores" },
          { href: "/desenvolvedores/sdk", label: "SDK" },
        ]}
        description="Biblioteca oficial e modular para conectar qualquer produto do ecossistema à Plataforma NEXACT sem duplicar infraestrutura."
        eyebrow="SDK interno · v1"
        title="SDK da Plataforma NEXACT"
      />
      <main className="bg-slate-50 py-12 lg:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:px-8">
          <DeveloperNav active="/desenvolvedores/sdk" />
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {modules.map((module) => (
              <Card className="p-5" key={module}>
                <Badge variant="primary">nexact.{module}</Badge>
                <p className="mt-3 text-sm text-content-secondary">
                  Interface estável, assíncrona e independente de plataforma.
                </p>
              </Card>
            ))}
          </section>
          <section className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
            <Card className="overflow-hidden p-0">
              <div className="border-b border-slate-200 p-6">
                <Heading as="h2" size="sm">
                  Integração recomendada
                </Heading>
              </div>
              <pre className="overflow-auto bg-slate-950 p-6 text-sm leading-7 text-cyan-100">
                <code>{example}</code>
              </pre>
            </Card>
            <Card>
              <Heading as="h2" size="sm">
                Garantias do SDK
              </Heading>
              <ul className="mt-5 grid gap-3 text-sm text-content-secondary">
                <li>✓ Renovação automática de sessão</li>
                <li>✓ Tokens e cache criptografados</li>
                <li>✓ Fallback offline e sync incremental</li>
                <li>✓ Erros padronizados</li>
                <li>✓ Telemetria somente com consentimento</li>
                <li>✓ HTTPS obrigatório fora de localhost</li>
              </ul>
            </Card>
          </section>
        </div>
      </main>
    </>
  );
}
