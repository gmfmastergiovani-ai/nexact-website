import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ channel: string }>;
};

const supportedChannels = new Set([
  "preview",
  "beta",
  "early-access",
  "stable",
  "enterprise",
]);

export async function GET(_request: Request, context: RouteContext) {
  const { channel } = await context.params;

  if (!supportedChannels.has(channel)) {
    return NextResponse.json(
      { error: "Canal de atualização inválido." },
      { status: 404 },
    );
  }

  const betaRelease = {
    releaseId: "0.3.0-beta.64",
    version: "0.3.0",
    build: "64",
    channel: "beta",
    publishedAt: "2026-08-25T12:00:00.000Z",
    summary:
      "HOTFIX 0.3.0-H01 para o relatório DXF, preservando a atualização manual segura da Beta sem assinatura digital.",
    critical: false,
    notes: {
      improvements: [
        "O relatório DXF agora é responsivo, rolável e consolida avisos repetidos antes dos detalhes técnicos.",
      ],
      fixes: [
        "Cabeçalho e rodapé do relatório DXF permanecem acessíveis, com fechamento por X, Escape ou botão Fechar e restauração do foco.",
      ],
      knownIssues: [
        "O Windows pode exibir o SmartScreen enquanto a Beta for distribuída sem certificado Authenticode.",
      ],
      changes: [
        "A instalação desta atualização é manual conforme a política transitória da Beta.",
      ],
    },
    artifact: {
      platform: "windows-x64",
      fileName: "NexactCAD-Beta-Setup-0.3.0-build64-x64.exe",
      downloadUrl: "https://www.nexact.com.br/downloads/nexactcad/windows",
      bytes: 104089581,
      sha256:
        "6b2037795b4d9ba5616eee933de2769a704b6dcc7eb08b38df0b5779ea6fb3cd",
      signatureSubject: "NEXACT",
      deliveryMode: "manual",
      signed: false,
      authenticodePolicy: "deferred-by-policy",
    },
  } as const;

  const earlyAccessRelease = {
    releaseId: "0.4.0-early-access.82",
    version: "0.4.0",
    build: "82",
    channel: "early-access",
    publishedAt: "2026-10-23T00:00:00.000Z",
    summary:
      "Maintenance Release do NexactCAD integrado, com correções de preservação DNX e interoperabilidade DWG.",
    critical: false,
    notes: {
      improvements: [
        "Modelagem Architecture 2D paramétrica com Walls, Doors, Windows, Rooms, Columns, Floors, Ceilings, Stairs, Ramps e Roofs.",
        "Documentação associativa com Sections, Elevations, Schedules, Styles e Templates.",
        "Workspace 3D Early Access com Orbit/Pan/Zoom, vistas padrão, seleção, picking e inferências espaciais.",
        "Wireframe, Hidden Line, Shaded, Shaded + Edges, Hide/Isolate/Transparency, Section Plane e Section Box.",
        "Topography/Terrain Early Access com importação de pontos, classificação, superfícies TIN, contornos, perfis, comparação, traverse e nivelamento.",
        "Abertura e exportação DWG pelo worker offline ACadSharp no perfil de entidades homologado.",
      ],
      fixes: [
        "Recuperação rastreável de linhas degeneradas.",
        "Salvamento DNX corrigido após importação DWG e preservação documental validada na reabertura.",
        "Exportação DWG AC1032 aprimorada, com diagnósticos explícitos para adaptações.",
      ],
      knownIssues: [
        "Esta versão ainda não possui assinatura digital Authenticode; faça o download exclusivamente pelo site oficial NEXACT.",
        "DWG AC1014 não possui importação direta.",
        "Alguns objetos DWG podem exigir adaptação; a exportação não garante equivalência integral para todos os tipos de entidades.",
      ],
      changes: [
        "A atualização para o Build 82 usa o mesmo canal Setup e preserva configurações, documentos, NEXACT ID e entitlement.",
      ],
    },
    artifact: {
      platform: "windows-x64",
      fileName: "NexactCAD-Setup-0.4.0-Build82-x64.exe",
      downloadUrl: "https://www.nexact.com.br/downloads/nexactcad/windows",
      bytes: 143109090,
      sha256:
        "ce05ecbbe8247c4f71dfe24358755e71195b6e668e1f5ec8cd3827a7a54eece0",
      signatureSubject: null,
      deliveryMode: "manual",
      signed: false,
      authenticodePolicy: "REL-DEBT-001-temporary-acceptance",
    },
  } as const;

  const releases =
    channel === "beta"
      ? [betaRelease]
      : channel === "early-access"
        ? [earlyAccessRelease]
        : [];

  return NextResponse.json(
    {
      schemaVersion: 1,
      product: "NexactCAD",
      enabled: channel === "beta" || channel === "early-access",
      origin: "https://www.nexact.com.br",
      generatedAt: new Date().toISOString(),
      channel,
      releases,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
