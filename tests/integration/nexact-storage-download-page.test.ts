import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { GET as getOfficialInstaller } from "@/app/downloads/nexact-storage/NEXACT-Storage-0.2.0-Early-Access-Windows-x64.exe/route";
import { GET as getSha256Sums } from "@/app/downloads/nexact-storage/SHA256SUMS/route";
import { nexactStorageDownload } from "@/data/downloads";

const source = (file: string) => readFile(resolve(process.cwd(), file), "utf8");

describe("NEXACT Storage official download surface", () => {
  it("publishes the dedicated route and verified release identity", async () => {
    const [page, downloads, sitemap] = await Promise.all([
      source("src/app/downloads/nexact-storage/page.tsx"),
      source("src/data/downloads.ts"),
      source("src/app/sitemap.ts"),
    ]);

    expect(page).toContain("Diagnóstico → Prognóstico → Terapia → Método");
    expect(page).toContain("UNSIGNED EARLY ACCESS");
    expect(downloads).toContain("NEXACT Storage");
    expect(downloads).toContain(
      "3218F884BDC42DA200016E1A797E049045F758AA9C0FEB3F8EB7A110BA08D9CF",
    );
    expect(downloads).toContain(nexactStorageDownload.publicDownloadUrl);
    expect(sitemap).toContain('"/downloads/nexact-storage"');
  });

  it("mantém a entrada de download first-party e rejeita hosts temporários", async () => {
    const downloads = await source("src/data/downloads.ts");
    const forbiddenHosts = [
      "chatgpt.site",
      "localhost",
      "127.0.0.1",
      ".vercel.app",
    ];

    expect(nexactStorageDownload.publicDownloadUrl).toBe(
      `/downloads/nexact-storage/${nexactStorageDownload.fileName}`,
    );
    expect(nexactStorageDownload.publicDownloadUrl).toMatch(/^\/downloads\//);
    for (const host of forbiddenHosts) {
      expect(downloads).not.toContain(host);
      expect(nexactStorageDownload.publicDownloadUrl).not.toContain(host);
    }
  });

  it("redireciona a rota versionada somente ao Blob oficial imutável", () => {
    const response = getOfficialInstaller();
    const location = response.headers.get("location");

    expect(response.status).toBe(307);
    expect(response.headers.get("cache-control")).toContain("immutable");
    expect(location).toBe(nexactStorageDownload.physicalDownloadUrl);
    expect(location).toMatch(
      /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\/releases\/nexact-storage\/0\.2\.0\//,
    );
  });

  it("publica SHA256SUMS consistente com o artefato homologado", async () => {
    const response = getSha256Sums();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/plain");
    expect(await response.text()).toBe(
      `${nexactStorageDownload.sha256}  ${nexactStorageDownload.fileName}\n`,
    );
  });
});
