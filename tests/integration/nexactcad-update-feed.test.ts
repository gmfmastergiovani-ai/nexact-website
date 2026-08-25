import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/v1/updates/[channel]/route";

describe("Feed público de atualização do NexactCAD", () => {
  it("publica o Build 63 somente para entrega manual enquanto não há Authenticode", async () => {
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
      enabled: true,
      origin: "https://www.nexact.com.br",
      channel: "beta",
      releases: [
        {
          releaseId: "0.3.0-beta.63",
          version: "0.3.0",
          build: "63",
          channel: "beta",
          artifact: {
            platform: "windows-x64",
            fileName: "NexactCAD-Beta-Setup-0.3.0-build63-x64.exe",
            downloadUrl:
              "https://www.nexact.com.br/downloads/nexactcad/windows",
            bytes: 104087747,
            sha256:
              "bf1463c2b08749ee48c3968024077195c28f9d07587f5a5bc1c0142e15bda783",
            deliveryMode: "manual",
            signed: false,
            authenticodePolicy: "deferred-by-policy",
          },
        },
      ],
    });
  });

  it("mantém canais sem release desabilitados", async () => {
    const response = await GET(
      new Request("https://www.nexact.com.br/api/v1/updates/stable"),
      {
        params: Promise.resolve({ channel: "stable" }),
      },
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      enabled: false,
      channel: "stable",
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
