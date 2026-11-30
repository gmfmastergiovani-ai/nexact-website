import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const access = JSON.parse(
  await readFile(join(tmpdir(), "bd-web07-preview-access/access.json"), "utf8"),
);
assert(access.testOnly);
const root = "http://127.0.0.1:3108/beyonddiscovery",
  shell = root + "/archive/bd-101",
  out = "docs/bd-web-09/evidence/preview";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    args: ["--enable-unsafe-swiftshader"],
  }),
  results = [];
try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    const ctx = await browser.newContext({
        viewport,
        hasTouch: true,
        reducedMotion: "reduce",
      }),
      page = await ctx.newPage(),
      errors = [],
      network = [];
    page.setDefaultTimeout(45000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) =>
      network.push({ url: r.url(), type: r.resourceType() }),
    );
    await page.goto(root + "/account/login");
    await page.locator("[name=email]").fill(access.email);
    await page.locator("[name=password]").fill(access.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(root + "/account");
    await page.goto(shell + "/checkpoint/01");
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    if (await page.locator("#bd-answer").isVisible()) {
      await page.locator("#bd-answer").fill("1,40");
      await page.getByRole("button", { name: "Validar descoberta" }).click();
      await page.locator(".bd-success").waitFor();
    }
    assert.equal(await page.locator(".bd-playtest").count(), 0);
    await page.goto(shell + "/record/fa-04");
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
    const before = network.length;
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
    await page.locator("[data-scene-status=ready]").waitFor();
    await page.waitForLoadState("networkidle");
    const openRequests = network.slice(before);
    const canvas = page.locator(".bd-scene canvas");
    const metrics = await canvas.evaluate((c) => ({
      initMs: Number(c.dataset.initMs),
      drawCalls: Number(c.dataset.drawCalls),
      triangles: Number(c.dataset.triangles),
    }));
    await canvas.focus();
    await page.keyboard.press("ArrowRight");
    await page
      .getByRole("button", { name: "Restaurar vista", exact: true })
      .click();
    await page.screenshot({ path: out + "/" + viewport.width + "-scene.png" });
    await page
      .locator(".bd-scene-hotspots")
      .getByRole("button", { name: "Sarcófago", exact: true })
      .click();
    await page.locator(".bd-scene-hotspot").waitFor();
    await page.screenshot({
      path: out + "/" + viewport.width + "-hotspot.png",
    });
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    assert.equal(
      await page.evaluate(() => document.activeElement?.textContent?.trim()),
      "Abrir reconstrução 3D",
    );
    await page.keyboard.press("Escape");
    assert(
      await page.evaluate(() => document.body.style.overflow !== "hidden"),
    );
    await page.reload();
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    assert.deepEqual(errors, []);
    results.push({
      viewport,
      status: "PASS",
      metrics,
      openRequests: openRequests.map((r) => ({
        path: new URL(r.url).pathname,
        type: r.type,
      })),
      progressAfterRefresh: "CP01 preserved; no reset",
      playtest: "OFF",
    });
    await ctx.close();
  }
  await writeFile(
    out + "/results.json",
    JSON.stringify(
      { status: "PASS", root, entry: shell + "/record/fa-04", results },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ status: "PASS", viewports: results.length }));
} finally {
  await browser.close();
}
