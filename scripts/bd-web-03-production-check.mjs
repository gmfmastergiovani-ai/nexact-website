import { createRequire } from "node:module";
import { writeFile, mkdir, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.BD_BASE_URL || "http://127.0.0.1:3109";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage();
  await page.goto(origin + "/beyonddiscovery/archive/bd-101/checkpoint/01");
  await page
    .getByText("Não foi possível validar agora.", { exact: false })
    .waitFor();
  await page.locator("#bd-answer").fill("1.4");
  assert.equal(
    await page.getByRole("button", { name: "Validar descoberta" }).isEnabled(),
    false,
  );
  assert.equal(await page.locator(".bd-success").count(), 0);
  assert.equal(await page.locator(".bd-stages [data-state=LOCKED]").count(), 4);
  const markers = [
    "referencias independentes convergindo para um mesmo ponto",
    "BD_PROGRESS_SECRET",
    "createHmac",
    "cp03Policy",
    "Comece pela indicação da parede oeste",
  ];
  let scanned = 0;
  async function scan(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const p = resolve(dir, entry.name);
      if (entry.isDirectory()) await scan(p);
      else if (/\.(js|map)$/.test(entry.name)) {
        const text = await readFile(p, "utf8");
        scanned++;
        for (const marker of markers)
          assert(!text.includes(marker), "sensitive marker in client asset");
      }
    }
  }
  await scan(resolve(".next/static"));
  await mkdir(resolve("docs/bd-web-03/evidence"), { recursive: true });
  await page.screenshot({
    path: resolve("docs/bd-web-03/evidence/production-fail-closed.png"),
    fullPage: true,
  });
  const result = {
    date: new Date().toISOString(),
    origin,
    productionWithoutSecret: "PASS — no authoritative unlock",
    clientAssetsScanned: scanned,
    sensitiveMarkersFound: 0,
  };
  await writeFile(
    resolve("docs/bd-web-03/evidence/production-security-results.json"),
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
