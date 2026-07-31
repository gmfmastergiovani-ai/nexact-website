import type { Metadata } from "next";

import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { RuntimeConfigurationManager } from "@/components/admin/RuntimeConfigurationManager";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { remoteConfigService } from "@/server/remote-config";
import { catalogService } from "@/server/catalog";

export const metadata: Metadata = { title: "Configurações" };

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [flagsResult, configurationsResult, productsResult] = await Promise.all(
    [
      remoteConfigService.listFeatureFlags(),
      remoteConfigService.listConfigurations(),
      catalogService.listProducts({ order: "asc" }),
    ],
  );
  const flags = flagsResult.ok ? flagsResult.data.data : [];
  const configurations = configurationsResult.ok
    ? configurationsResult.data.data
    : [];
  const apps = productsResult.ok
    ? productsResult.data.data.map((product) => ({
        id: product.id,
        name: product.name,
      }))
    : [];
  return (
    <div>
      <AdminPageHeader
        eyebrow="Platform Core"
        title="Feature Flags e Configuração Remota"
        description="Controle central de comportamento, parâmetros tipados, liberações graduais e regras combináveis para todos os produtos NEXACT."
      />
      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <Badge variant="primary">{flags.length}</Badge>
          <p className="mt-3 font-semibold">Feature Flags</p>
          <p className="mt-1 text-sm text-content-secondary">
            Temporárias, permanentes, experimentais, internas e de teste.
          </p>
        </Card>
        <Card>
          <Badge variant="success">{configurations.length}</Badge>
          <p className="mt-3 font-semibold">Parâmetros remotos</p>
          <p className="mt-1 text-sm text-content-secondary">
            Booleanos, números, textos, listas e objetos.
          </p>
        </Card>
        <Card>
          <Badge variant="outline">RBAC + auditoria</Badge>
          <p className="mt-3 font-semibold">Entrega segura</p>
          <p className="mt-1 text-sm text-content-secondary">
            Snapshots versionados com ETag, TTL e fallback offline.
          </p>
        </Card>
      </section>
      <RuntimeConfigurationManager
        apps={apps}
        initialConfigurations={configurations as never[]}
        initialFlags={flags as never[]}
      />
    </div>
  );
}
