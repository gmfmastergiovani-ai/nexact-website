import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(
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
const url = root + "/archive/bd-101/scene/site17-main";
const out =
  "docs/bd-web-09r/evidence/" + (process.env.BD_PREVIEW_LABEL || "inspection");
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
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
    const pre = requests.filter((u) => u.includes("?asset="));
    assert.equal(pre.length, 0, "No photo downloads before opening");
    const cookie = (await context.cookies())
      .map((c) => c.name + "=" + c.value)
      .join("; ");
    const get = async () => {
      const r = await context.request.get(url, { headers: { Cookie: cookie } });
      assert.equal(r.status(), 200);
      return r.json();
    };
    const before = await get();
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
    await page.locator("[data-scene-status=ready]").waitFor();
    const canvas = page.locator(".bd-scene canvas");
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    const profiles = [];
    for (const quality of ["LOW", "STANDARD", "HIGH"]) {
      const qualityStarted = Date.now();
      const reused = (await canvas.getAttribute("data-fidelity")) === quality;
      await page.getByLabel("Qualidade da reconstrução").selectOption(quality);
      await page.waitForFunction((q) => {
        const d = document.querySelector(".bd-scene canvas")?.dataset;
        return d?.fidelity === q && d?.detailStatus === "ready";
      }, quality);
      const metrics = await canvas.evaluate((c) => ({
        ...c.dataset,
        width: c.width,
        height: c.height,
      }));
      const qualityReadyMs = Date.now() - qualityStarted;
      const cadence = await canvas.evaluate(async (c) => {
        const times = [];
        let last = performance.now();
        for (let n = 0; n < 25; n++) {
          await new Promise(requestAnimationFrame);
          c.dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
          );
          const now = performance.now();
          times.push(now - last);
          last = now;
        }
        times.splice(0, 5);
        times.sort((a, b) => a - b);
        return { medianFrameMs: times[10], approxFps: 1000 / times[10] };
      });
      profiles.push({
        profile: quality,
        qualityReadyMs,
        reusedInitialProfile: reused,
        cadence,
        ...metrics,
      });
      await page
        .getByRole("button", { name: "Restaurar vista", exact: true })
        .click();
      await canvas.screenshot({
        path: out + "/" + width + "-" + quality + ".png",
      });
    }
    await page
      .getByLabel("Qualidade da reconstrução")
      .selectOption(width === 390 ? "LOW" : "STANDARD");
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    for (const [id, name] of [
      ["general", "Visão geral"],
      ["entrance", "Entrada"],
      ["antechamber", "Antecâmara"],
      ["burial", "Câmara funerária"],
    ]) {
      await page
        .getByRole("group", { name: "Vistas e câmera" })
        .getByRole("button", { name, exact: true })
        .click();
      await canvas.screenshot({ path: out + "/" + width + "-" + id + ".png" });
    }
    for (const [id, name] of [
      ["sarcophagus", "Sarcófago"],
      ["west-wall", "Parede oeste"],
    ]) {
      await page
        .locator(".bd-scene-hotspots")
        .getByRole("button", { name, exact: true })
        .click();
      for (let n = 0; n < 5; n++)
        await page
          .getByRole("button", { name: "Aproximar vista", exact: true })
          .click();
      await canvas.screenshot({ path: out + "/" + width + "-" + id + ".png" });
    }
    await canvas.focus();
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Tab");
    assert(!(await canvas.evaluate((c) => document.activeElement === c)));
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    );
    const after = await get();
    assert.deepEqual(
      { epoch: before.epoch, revision: before.revision },
      { epoch: after.epoch, revision: after.revision },
    );
    assert.deepEqual(before.volumes, after.volumes);
    assert.deepEqual(before.hotspots, after.hotspots);
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    await page.reload();
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
    await page.locator("[data-scene-status=ready]").waitFor();
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    assert.deepEqual(errors, [], "browser errors");
    const external = requests.filter(
      (u) =>
        new URL(u).origin !== new URL(root).origin && !u.startsWith("data:"),
    );
    assert.deepEqual(external, []);
    results.push({
      width,
      status: "PASS",
      profiles,
      progressUnchanged: true,
      hotspotsUnchanged: true,
      noHeavyAssetsBeforeOpen: true,
      consoleErrors: errors,
      unexpectedExternal: external,
    });
    await context.close();
  }
  await writeFile(out + "/results.json", JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results));
} finally {
  await browser.close();
}
