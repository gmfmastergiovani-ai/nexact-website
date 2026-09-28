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
    releaseId: "0.4.0-early-access.74",
    version: "0.4.0",
    build: "74",
    channel: "early-access",
    publishedAt: "2026-09-28T00:00:00.000Z",
    summary:
      "NexactCAD Architecture integrado ao Workspace 3D Early Access, preservando o fluxo CAD 2D.",
    critical: false,
    notes: {
      improvements: [
        "Modelagem Architecture 2D paramétrica com Walls, Doors, Windows, Rooms, Columns, Floors, Ceilings, Stairs, Ramps e Roofs.",
        "Documentação associativa com Sections, Elevations, Schedules, Styles e Templates.",
        "Workspace 3D Early Access com Orbit/Pan/Zoom, vistas padrão, seleção, picking e inferências espaciais.",
        "Wireframe, Hidden Line, Shaded, Shaded + Edges, Hide/Isolate/Transparency, Section Plane e Section Box.",
      ],
      fixes: [
        "Preservação semântica DNX e interoperabilidade DXF/PDF validadas no package público.",
      ],
      knownIssues: [
        "Esta versão ainda não possui assinatura digital Authenticode; faça o download exclusivamente pelo site oficial NEXACT.",
      ],
      changes: [
        "A atualização do Build 73 para o Build 74 permanece manual e preserva configurações, documentos e entitlement.",
      ],
    },
    artifact: {
      platform: "windows-x64",
      fileName: "NexactCAD-Setup-0.4.0-Build74-x64.exe",
      downloadUrl: "https://www.nexact.com.br/downloads/nexactcad/windows",
      bytes: 119258378,
      sha256:
        "5d4c94c28b638d768f696015c9e09e5f43b3bf33be7aa19f2c397bc15873c08e",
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
