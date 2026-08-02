import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/v1/updates/[channel]/route";

describe("Feed público de atualização do NexactCAD", () => {
  it("mantém o canal Beta acessível, mas desabilitado enquanto o instalador não possui Authenticode", async () => {
    const response = await GET(
      new Request("https://www.nexact.com.br/api/v1/updates/beta"),
      {
        params: Promise.resolve({ channel: "beta" }),
      },
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toMatchObject({
      schemaVersion: 1,
      product: "NexactCAD",
      enabled: false,
      origin: "https://www.nexact.com.br",
      channel: "beta",
      releases: [],
    });
  });

  it("rejeita canais desconhecidos", async () => {
    const response = await GET(
      new Request("https://www.nexact.com.br/api/v1/updates/unknown"),
      {
        params: Promise.resolve({ channel: "unknown" }),
      },
    );

    expect(response.status).toBe(404);
  });
});
