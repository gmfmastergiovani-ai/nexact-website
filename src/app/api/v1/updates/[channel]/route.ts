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

  return NextResponse.json(
    {
      schemaVersion: 1,
      product: "NexactCAD",
      enabled: false,
      origin: "https://www.nexact.com.br",
      generatedAt: new Date().toISOString(),
      channel,
      releases: [],
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
