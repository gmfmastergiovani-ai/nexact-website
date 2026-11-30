import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.BD_PLAYWRIGHT_MODULE ||
    "C:/Users/giova/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright",
);
const access = JSON.parse(
  await readFile(
    join(
      process.env.LOCALAPPDATA,
      "BD-Web04-Postgres/preview-access/access.json",
    ),
    "utf8",
  ),
);
assert(access.testOnly);
const root =
  process.env.BD_PREVIEW_ROOT || "http://127.0.0.1:3116/beyonddiscovery";
assert.equal(new URL(root).hostname, "127.0.0.1");
const out =
  "docs/bd-web-09r-r1/evidence/" + (process.env.BD_PREVIEW_LABEL || "preview");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const results = [];
try {
  for (const width of process.env.BD_QUICK_CHECK ? [1440] : [390, 768, 1440]) {
    const context = await browser.newContext({
      viewport: {
        width,
        height: width === 390 ? 844 : width === 768 ? 1024 : 900,
      },
      hasTouch: width < 1440,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    page.setDefaultTimeout(45000);
    const errors = [],
      requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(root + "/account/login");
    await page.locator("[name=email]").fill(access.email);
    await page.locator("[name=password]").fill(access.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(root + "/account");
    await page.goto(root + "/archive/bd-101/record/fa-04");
    const open = page.getByRole("button", { name: "Abrir reconstrução 3D" });
    await open.waitFor();
    assert.equal(requests.filter((u) => u.includes("?asset=")).length, 0);
    const cookie = (await context.cookies())
      .map((c) => c.name + "=" + c.value)
      .join("; ");
    const sceneURL = root + "/archive/bd-101/scene/site17-main";
    const before = await (
      await context.request.get(sceneURL, { headers: { Cookie: cookie } })
    ).json();
    await open.click();
    await page.locator("[data-scene-status=ready]").waitFor();
    const canvas = page.locator(".bd-scene canvas");
    const ready = async () =>
      page.waitForFunction(
        () =>
          document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
          "ready",
      );
    await ready();
    assert.equal(await canvas.getAttribute("data-mode"), "INTERIOR");
    const initial = await canvas.evaluate((c) => ({ ...c.dataset }));
    for (const station of ["entrance", "antechamber", "burial"]) {
      await page
        .getByLabel("Estação interior", { exact: true })
        .selectOption(station);
      assert.equal(await canvas.getAttribute("data-station"), station);
      await canvas.screenshot({
        path: join(out, width + "-interior-" + station + ".png"),
      });
    }
    for (const [label, id] of [
      ["Sarcófago", "sarcophagus"],
      ["Parede oeste", "west-wall"],
    ]) {
      await page
        .locator(".bd-scene-hotspots")
        .getByRole("button", { name: label, exact: true })
        .click();
      await canvas.screenshot({
        path: join(out, width + "-interior-" + id + ".png"),
      });
    }
    const profiles = [];
    await page
      .getByLabel("Estação interior", { exact: true })
      .selectOption("burial");
    for (const q of ["LOW", "STANDARD", "HIGH"]) {
      const start = Date.now();
      await page.getByLabel("Qualidade da reconstrução").selectOption(q);
      await ready();
      const metrics = await canvas.evaluate((c) => ({
        ...c.dataset,
        width: c.width,
        height: c.height,
      }));
      profiles.push({ profile: q, readyMs: Date.now() - start, ...metrics });
      await canvas.screenshot({
        path: join(out, width + "-" + q + "-interior.png"),
      });
    }
    await page
      .getByRole("button", { name: "Vista de Arquivo", exact: true })
      .click();
    await ready();
    assert.equal(await canvas.getAttribute("data-mode"), "ARCHIVE");
    for (const [id, label] of [
      ["general", "Visão geral"],
      ["burial", "Câmara funerária"],
    ]) {
      await page
        .getByRole("group", { name: "Vistas e câmera" })
        .getByRole("button", { name: label, exact: true })
        .click();
      await canvas.screenshot({
        path: join(out, width + "-archive-" + id + ".png"),
      });
    }
    await page
      .getByRole("button", { name: "Exploração interior", exact: true })
      .click();
    await ready();
    await canvas.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("Shift+ArrowLeft");
    await page.keyboard.press("Home");
    const box = await canvas.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.mouse.move(
        box.x + box.width / 2 + 50,
        box.y + box.height / 2 + 10,
        { steps: 5 },
      );
      await page.mouse.up();
    }
    const after = await (
      await context.request.get(sceneURL, { headers: { Cookie: cookie } })
    ).json();
    assert.equal(after.revision, before.revision);
    assert.equal(after.epoch, before.epoch);
    assert.deepEqual(after.hotspots, before.hotspots);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    );
    assert.equal(overflow, false);
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    assert(await open.evaluate((e) => e === document.activeElement));
    await page.reload();
    await open.click();
    await page.locator("[data-scene-status=ready]").waitFor();
    await ready();
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Fechar registro", exact: true })
      .click();
    assert.notEqual(
      await page.evaluate(() => document.body.style.overflow),
      "hidden",
    );
    assert.deepEqual(errors, []);
    const external = requests.filter(
      (u) => /^https?:/.test(u) && new URL(u).origin !== new URL(root).origin,
    );
    assert.deepEqual(external, []);
    results.push({
      width,
      status: "PASS",
      initial,
      profiles,
      progressUnchanged: true,
      hotspotsUnchanged: true,
      focusRestored: true,
      scrollRestored: true,
      overflow,
      consoleErrors: errors,
      unexpectedExternal: external,
    });
    await context.close();
  }
  await writeFile(join(out, "results.json"), JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ status: "PASS", viewports: results.length }));
} finally {
  await browser.close();
}
