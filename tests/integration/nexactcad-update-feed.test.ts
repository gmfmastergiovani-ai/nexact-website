import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/v1/updates/[channel]/route";

describe("Feed público de atualização do NexactCAD", () => {
  it("oferece o Build 73 manual ao cliente Early Access Build 72", async () => {
    const response = await GET(
      new Request("https://www.nexact.com.br/api/v1/updates/early-access"),
      {
        params: Promise.resolve({ channel: "early-access" }),
      },
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      enabled: true,
      channel: "early-access",
      releases: [
        {
          releaseId: "0.4.0-early-access.73",
          version: "0.4.0",
          build: "73",
          channel: "early-access",
          artifact: {
            fileName: "NexactCAD-Pro-Early-Access-Setup-0.4.0-build73-x64.exe",
            bytes: 105533899,
            sha256:
              "0e80f7e3d01f4647c6bd583437be930db8c256148d95f5c33d3ec0bc641975a1",
            deliveryMode: "manual",
            signed: false,
            authenticodePolicy: "REL-DEBT-001-temporary-acceptance",
          },
        },
      ],
    });
  });

  it("publica o Build 64 somente para entrega manual enquanto não há Authenticode", async () => {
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
          releaseId: "0.3.0-beta.64",
          version: "0.3.0",
          build: "64",
          channel: "beta",
          artifact: {
            platform: "windows-x64",
            fileName: "NexactCAD-Beta-Setup-0.3.0-build64-x64.exe",
            downloadUrl:
              "https://www.nexact.com.br/downloads/nexactcad/windows",
            bytes: 104089581,
            sha256:
              "6b2037795b4d9ba5616eee933de2769a704b6dcc7eb08b38df0b5779ea6fb3cd",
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
