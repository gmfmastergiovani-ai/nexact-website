import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ channel: string }>;
};

const supportedChannels = new Set(["preview", "beta", "stable", "enterprise"]);

export async function GET(_request: Request, context: RouteContext) {
  const { channel } = await context.params;

  if (!supportedChannels.has(channel)) {
    return NextResponse.json(
      { error: "Canal de atualização inválido." },
      { status: 404 },
    );
  }

  const betaRelease = {
    releaseId: "0.3.0-beta.63",
    version: "0.3.0",
    build: "63",
    channel: "beta",
    publishedAt: "2026-08-25T12:00:00.000Z",
    summary:
      "Correção da associação DNX e atualização manual segura para a Beta sem assinatura digital.",
    critical: false,
    notes: {
      improvements: [
        "O Update Center agora informa novas versões Beta e abre exclusivamente a página oficial de download.",
      ],
      fixes: [
        "A associação .dnx foi corrigida para instalação por usuário, abertura por duplo clique e remoção segura na desinstalação.",
        "Pacotes sem Authenticode não podem ser baixados ou executados pelo fluxo integrado.",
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
      fileName: "NexactCAD-Beta-Setup-0.3.0-build63-x64.exe",
      downloadUrl: "https://www.nexact.com.br/downloads/nexactcad/windows",
      bytes: 104087747,
      sha256:
        "bf1463c2b08749ee48c3968024077195c28f9d07587f5a5bc1c0142e15bda783",
      signatureSubject: "NEXACT",
      deliveryMode: "manual",
      signed: false,
      authenticodePolicy: "deferred-by-policy",
    },
  } as const;

  return NextResponse.json(
    {
      schemaVersion: 1,
      product: "NexactCAD",
      enabled: channel === "beta",
      origin: "https://www.nexact.com.br",
      generatedAt: new Date().toISOString(),
      channel,
      releases: channel === "beta" ? [betaRelease] : [],
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
