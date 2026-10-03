import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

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
    expect(downloads).toContain(
      "https://nexact-storage.giovani-mf.chatgpt.site/#download",
    );
    expect(sitemap).toContain('"/downloads/nexact-storage"');
  });
});
