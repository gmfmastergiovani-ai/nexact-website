import { createRequire } from "node:module";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(
    process.env.BD_PLAYWRIGHT_MODULE ||
      "C:/Users/giova/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright",
  ),
  access = JSON.parse(
    await readFile(
      join(tmpdir(), "bd-web07-preview-access/access.json"),
      "utf8",
    ),
  );
assert(access.testOnly);
const root =
    process.env.BD_PREVIEW_ROOT || "http://127.0.0.1:3108/beyonddiscovery",
  record = root + "/archive/bd-101/record/fa-04",
  url = root + "/archive/bd-101/scene/site17-main";
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    }),
    page = await context.newPage();
  page.setDefaultTimeout(45000);
  await page.goto(root + "/account/login");
  await page.locator("[name=email]").fill(access.email);
  await page.locator("[name=password]").fill(access.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL(root + "/account");
  await page.goto(record);
  await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
  const cookie = (await context.cookies())
    .map((c) => c.name + "=" + c.value)
    .join("; ");
  const before = await (
    await context.request.get(url, { headers: { Cookie: cookie } })
  ).json();

  const cases = [];
  for (const asset of [
    "t01",
    "t02",
    "t03",
    "t04",
    "t05",
    "t06",
    "t07",
    "t08",
  ]) {
    const pattern = "**/scene/site17-main?asset=" + asset + "&quality=*";
    await page.route(pattern, (r) => r.abort());
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
    await page.locator("[data-scene-status=ready]").waitFor();
    await page
      .getByRole("button", { name: "Exploração interior", exact: true })
      .click();
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "fallback",
    );
    await page
      .getByLabel("Estação interior", { exact: true })
      .selectOption("burial");
    assert.equal(
      await page.locator(".bd-scene canvas").getAttribute("data-station"),
      "burial",
    );
    await page
      .getByRole("button", { name: "Vista de Arquivo", exact: true })
      .click();
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    await page.unroute(pattern);
    console.log(asset + " recovered");
    cases.push({
      asset,
      status: "PASS",
      interiorNavigable: true,
      archiveRecovered: true,
    });
  }
  const after = await (
    await context.request.get(url, { headers: { Cookie: cookie } })
  ).json();
  assert.equal(after.epoch, before.epoch);
  assert.equal(after.revision, before.revision);
  await writeFile(
    "docs/bd-web-09r-r2/evidence/material-failure-isolation.json",
    JSON.stringify(
      {
        status: "PASS",
        packedAssetFailures: cases,
        progressUnchanged: true,
        channels:
          "Packed height, localized photo and support fail together per asset; independent material feature faults are in the private visual harness.",
      },
      null,
      2,
    ),
  );
  console.log("Individual packed asset failure isolation: PASS");
} finally {
  await browser.close();
}
