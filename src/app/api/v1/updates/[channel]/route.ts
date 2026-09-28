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
    releaseId: "0.4.0-early-access.73",
    version: "0.4.0",
    build: "73",
    channel: "early-access",
    publishedAt: "2026-09-28T02:29:20.000Z",
    summary:
      "Architecture Early Access preservado e NexactCAD Topo v0.1.0 integrado ao Desktop com infraestrutura N3D.",
    critical: false,
    notes: {
      improvements: [
        "Modelagem Architecture 2D paramétrica com Walls, Doors, Windows, Rooms, Columns, Floors, Ceilings, Stairs, Ramps e Roofs.",
        "Documentação associativa com Sections, Elevations, Schedules, Styles e Templates.",
        "Topografia profissional com Points/COGO, Terrain/TIN, contours, análises, profiles, volumes, traverse e geometric leveling.",
      ],
      fixes: [
        "Preservação semântica DNX e interoperabilidade DXF/PDF validadas no package público.",
      ],
      knownIssues: [
        "Esta versão ainda não possui assinatura digital Authenticode; faça o download exclusivamente pelo site oficial NEXACT.",
      ],
      changes: [
        "A atualização do Build 72 para o Build 73 permanece manual e preserva configurações e documentos.",
      ],
    },
    artifact: {
      platform: "windows-x64",
      fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
      downloadUrl: "https://www.nexact.com.br/downloads/nexactcad/windows",
      bytes: 105533899,
      sha256:
        "0e80f7e3d01f4647c6bd583437be930db8c256148d95f5c33d3ec0bc641975a1",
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
