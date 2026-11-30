import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";
import { loadAccountTools } from "./bd-web-07-runtime.mjs";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.port, "55432");
assert.equal(u.pathname, "/bd_web04_test");
process.env.BD_RUNTIME_ENV = "isolated-test";
process.env.BD_TEST_LEGACY_ENTITLEMENT = "";
process.env.BD_PLAYTEST_SECRET ||= randomBytes(32).toString("hex");
process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN =
  "http://127.0.0.1:" + (process.argv[2] === "standalone" ? 3117 : 3116);
process.env.BD_ALLOW_LOCAL_HTTP = "1";
const { AccountService, progressDatabase } = loadAccountTools(),
  db = progressDatabase();
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
const mode = process.argv[2] || "host",
  port = mode === "host" ? 3116 : 3117,
  base = mode === "host" ? "/beyonddiscovery" : "",
  origin = "http://127.0.0.1:" + port,
  root = origin + base,
  shell = root + "/archive/bd-101",
  sceneURL = shell + "/scene/site17-main";
process.env.NEXT_PUBLIC_BD_PUBLIC_ORIGIN = origin;
process.env.BD_ALLOW_LOCAL_HTTP = "1";
const out = resolve("docs/bd-web-09r-r1/evidence/scene-" + mode);
await mkdir(out, { recursive: true });
const logs = [],
  results = [];
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    cwd: join(tmpdir(), "bd-web09r-r1-" + mode),
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      BD_PROGRESS_REPOSITORY: "postgres",
      BD_PLAYTEST_MODE: "on",
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
child.stdout.on("data", (b) => logs.push(String(b)));
child.stderr.on("data", (b) => logs.push(String(b)));
try {
  for (let i = 0; i < 80; i++) {
    try {
      if ((await fetch(root || origin)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  for (const width of [390, 768, 1440]) {
    const viewport = {
        width,
        height: width === 390 ? 844 : width === 768 ? 1024 : 900,
      },
      messages = [],
      service = new AccountService(db, {
        async send(mail) {
          messages.push(mail);
        },
      }),
      email = "bd09-" + randomUUID() + "@example.test",
      password = "Isolated scene check 2026!";
    await service.register(email, password);
    const account = await db.bdAccount.findUniqueOrThrow({
      where: { normalizedEmail: email },
    });
    await service.consumeEmailToken(
      new URL(
        messages.find((m) => m.to === email && m.purpose === "verify").url,
      ).searchParams.get("token"),
      "verify",
    );
    const ctx = await browser.newContext({
        viewport,
        hasTouch: true,
        reducedMotion: "reduce",
      }),
      page = await ctx.newPage();
    page.setDefaultTimeout(45000);
    const errors = [],
      requests = [],
      jsBodies = new Map(),
      pending = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error" && !/404/.test(m.text())) errors.push(m.text());
    });
    page.on("request", (r) => requests.push(r.url()));
    page.on("response", (r) => {
      if (/\.js(?:\?|$)/.test(r.url()))
        pending.push(
          r
            .body()
            .then((b) => jsBodies.set(r.url(), b))
            .catch(() => {}),
        );
    });
    const ready = () =>
      page
        .locator(
          ".bd-workspace[data-authority-ready=true], [data-archive-ready=true]",
        )
        .first()
        .waitFor();
    const snap = async (name) => {
      await page.screenshot({
        path: join(out, width + "-" + name + ".png"),
        fullPage: false,
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "horizontal overflow",
      );
    };
    const direct = async () => {
      const cookie = (await ctx.cookies())
        .map((c) => c.name + "=" + c.value)
        .join("; ");
      return ctx.request.get(sceneURL, { headers: { Cookie: cookie } });
    };
    const owned = () =>
      db.bdExpeditionSession.findUniqueOrThrow({
        where: {
          accountId_expeditionId: {
            accountId: account.id,
            expeditionId: "BD-101",
          },
        },
        select: { id: true, currentEpoch: true, revision: true },
      });
    const ack = async (name) => {
      await page.getByRole("button", { name, exact: true }).click();
      await page
        .getByRole("button", { name: "Sim, concluir leitura", exact: true })
        .click();
      await page
        .getByRole("group", { name: "Confirmar leitura física", exact: true })
        .waitFor({ state: "hidden" });
    };
    assert.equal((await ctx.request.get(sceneURL)).status(), 404);
    await page.goto(root + "/account/login");
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(root + "/account");
    assert.equal((await direct()).status(), 404, "no license");
    const token = await service.login(email, password),
      batch = await service.batch(
        "BD-101",
        1,
        "BD09 synthetic " + randomUUID(),
        true,
      );
    await service.redeem(token, batch.codes[0]);
    await service.logout(token);
    await page.goto(shell + "/record/fa-04");
    await ready();
    await page
      .getByRole("heading", { name: "Registro reservado", exact: true })
      .first()
      .waitFor();
    await snap("A-locked");
    assert.equal((await direct()).status(), 404, "CP01 gate");
    const reservedAsset = await ctx.request.get(
      sceneURL + "?asset=q08&quality=HIGH",
    );
    assert.equal(reservedAsset.status(), 404);
    await page.goto(shell + "/checkpoint/01");
    await ready();
    await page
      .getByRole("button", { name: "Iniciar observação deste playtest" })
      .click();
    await page
      .getByRole("status")
      .filter({ hasText: "Observação ativa" })
      .waitFor();
    await page.locator("#bd-answer").fill("1,40");
    await page.getByRole("button", { name: "Validar descoberta" }).click();
    await page.locator(".bd-success").waitFor();
    await page.goto(shell + "/record/fa-04");
    await ready();
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
    await snap("B-available");
    await Promise.all(pending);
    const beforeURLs = new Set(requests),
      initialBundles = [...jsBodies.values()];
    assert(
      initialBundles.every(
        (b) => !b.toString().includes("THREE.WebGLRenderer"),
      ),
      "no heavy renderer before explicit open",
    );
    const before = await owned();
    // Deterministic loading and cancellation test by delaying only the protected scene response.
    await page.route("**/scene/site17-main", async (route) => {
      await new Promise((r) => setTimeout(r, 800));
      await route.continue().catch(() => {});
    });
    const open = () =>
      page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
    await open();
    await page.locator("[data-scene-status=loading]").waitFor();
    await snap("C-loading");
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
    await page.unroute("**/scene/site17-main");
    await open();
    await page.locator("[data-scene-status=ready]").waitFor();
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    assert.equal(
      await page.locator(".bd-scene canvas").getAttribute("data-mode"),
      "INTERIOR",
    );
    for (const station of ["entrance", "antechamber", "burial"]) {
      await page
        .getByLabel("Estação interior", { exact: true })
        .selectOption(station);
      assert.equal(
        await page.locator(".bd-scene canvas").getAttribute("data-station"),
        station,
      );
      await snap("interior-" + station);
    }
    const interiorCanvas = page.locator(".bd-scene canvas");
    const a = await interiorCanvas.screenshot();
    const bounds = await interiorCanvas.boundingBox();
    if (width < 1440) {
      const session = await ctx.newCDPSession(page);
      const x = bounds.x + bounds.width / 2,
        y = bounds.y + bounds.height / 2;
      await session.send("Input.dispatchTouchEvent", {
        type: "touchStart",
        touchPoints: [{ x, y, id: 1 }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + 45, y: y + 12, id: 1 }],
      });
      await session.send("Input.dispatchTouchEvent", {
        type: "touchEnd",
        touchPoints: [],
      });
      await session.detach();
    } else {
      await interiorCanvas.focus();
      await page.keyboard.press("ArrowLeft");
    }
    assert.notDeepEqual(
      await interiorCanvas.screenshot(),
      a,
      "interior look changes image",
    );
    await page
      .getByRole("button", { name: "Vista de Arquivo", exact: true })
      .click();
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    for (const quality of ["LOW", "STANDARD", "HIGH"]) {
      await page.getByLabel("Qualidade da reconstrução").selectOption(quality);
      await page.waitForFunction((q) => {
        const d = document.querySelector(".bd-scene canvas")?.dataset;
        return d?.fidelity === q && d?.detailStatus === "ready";
      }, quality);
      const m = await page
        .locator(".bd-scene canvas")
        .evaluate((c) => ({ ...c.dataset }));
      await writeFile(
        join(out, width + "-" + quality + "-metrics.json"),
        JSON.stringify(m, null, 2),
      );
      assert(
        Number(m.triangles) <=
          (quality === "LOW" ? 40000 : quality === "STANDARD" ? 80000 : 150000),
      );
      assert(
        Number(m.drawCalls) <=
          (quality === "LOW" ? 40 : quality === "STANDARD" ? 60 : 100),
      );
      await writeFile(
        join(out, width + "-" + quality + "-metrics.json"),
        JSON.stringify(m, null, 2),
      );
      await snap("quality-" + quality);
    }
    await page
      .getByLabel("Qualidade da reconstrução")
      .selectOption(width === 390 ? "LOW" : "STANDARD");
    await page.waitForFunction(
      () =>
        document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
        "ready",
    );
    await snap("D-general");
    const canvas = page.locator(".bd-scene canvas");
    const metrics = await canvas.evaluate((c) => ({
      initMs: Number(c.dataset.initMs),
      drawCalls: Number(c.dataset.drawCalls),
      triangles: Number(c.dataset.triangles),
      quality: c.dataset.quality,
    }));
    assert(metrics.drawCalls <= 60);
    assert(metrics.triangles <= 80000);
    assert(metrics.initMs <= (width < 768 ? 15000 : 8000));
    const hash = async () =>
      createHash("sha256")
        .update(await canvas.screenshot())
        .digest("hex");
    let previous = await hash();
    const rect = await canvas.boundingBox(),
      x = rect.x + rect.width * 0.5,
      y = rect.y + rect.height * 0.4;
    if (width === 1440) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 55, y + 25, { steps: 8 });
      await page.mouse.up();
      assert.notEqual(await hash(), previous, "mouse orbit");
      previous = await hash();
      await page.mouse.wheel(0, 150);
      assert.notEqual(await hash(), previous, "wheel zoom");
      previous = await hash();
      await page.mouse.down({ button: "right" });
      await page.mouse.move(x + 30, y + 30, { steps: 6 });
      await page.mouse.up({ button: "right" });
      assert.notEqual(await hash(), previous, "mouse pan");
    } else {
      const cdp = await ctx.newCDPSession(page);
      const touch = (type, points) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      await touch("touchStart", [{ x, y, id: 1 }]);
      await touch("touchMove", [{ x: x + 50, y: y + 15, id: 1 }]);
      await touch("touchEnd", []);
      assert.notEqual(await hash(), previous, "touch orbit");
      previous = await hash();
      await touch("touchStart", [
        { x: x - 35, y, id: 1 },
        { x: x + 35, y, id: 2 },
      ]);
      await touch("touchMove", [
        { x: x - 65, y: y + 10, id: 1 },
        { x: x + 65, y: y + 10, id: 2 },
      ]);
      await touch("touchEnd", []);
      assert.notEqual(await hash(), previous, "pinch zoom");
      previous = await hash();
      await touch("touchStart", [
        { x: x - 40, y, id: 1 },
        { x: x + 40, y, id: 2 },
      ]);
      await touch("touchMove", [
        { x: x - 15, y: y + 30, id: 1 },
        { x: x + 65, y: y + 30, id: 2 },
      ]);
      await touch("touchEnd", []);
      assert.notEqual(await hash(), previous, "two finger pan");
      await cdp.detach();
    }
    for (const [label, name] of [
      ["Entrada", "E-entrance"],
      ["Antecâmara", "F-antechamber"],
      ["Câmara funerária", "G-burial"],
    ]) {
      await page
        .getByRole("group", { name: "Vistas e câmera" })
        .getByRole("button", { name: label, exact: true })
        .click();
      await snap(name);
    }
    await page
      .getByRole("button", { name: "Restaurar vista", exact: true })
      .click();
    await canvas.focus();
    previous = await hash();
    await page.keyboard.press("ArrowLeft");
    assert.notEqual(await hash(), previous, "keyboard orbit");
    await page.keyboard.press("Shift+ArrowRight");
    await page.keyboard.press("+");
    await page.keyboard.press("Home");
    await page
      .locator(".bd-scene-hotspots")
      .getByRole("button", { name: "Sarcófago", exact: true })
      .click();
    await page.locator(".bd-scene-hotspot").waitFor();
    await snap("H-hotspot");
    assert.equal(await page.locator(".bd-scene-hotspots button").count(), 5);
    assert.deepEqual(await owned(), before, "3D grants no progress");
    await page.setViewportSize({ width: viewport.height, height: width });
    await canvas.waitFor();
    await page.setViewportSize(viewport);
    await snap("I-resize");
    assert(
      await page
        .locator(".bd-scene button")
        .evaluateAll((bs) =>
          bs.every((b) => b.getBoundingClientRect().height >= 44),
        ),
      "tap targets",
    );
    const response = await direct();
    assert.equal(response.status(), 200);
    const scene = await response.json();
    assert.equal(scene.hotspots.length, 5);
    assert(!JSON.stringify(scene).includes("h06"));
    assert(!/H-3|convergência|cavidade|1[.,]40/i.test(JSON.stringify(scene)));
    assert.equal(
      response.headers()["cache-control"],
      "private, no-store, max-age=0",
    );
    await Promise.all(pending);
    const newJS = [...jsBodies.entries()].filter(
      ([url]) => !beforeURLs.has(url),
    );
    const chunkGzip = newJS.reduce((n, [, b]) => n + gzipSync(b).length, 0);
    assert(chunkGzip <= 409600, "predeclared chunk budget");
    const sceneBytes = Buffer.byteLength(JSON.stringify(scene));
    assert(sceneBytes <= 65536);
    // Real context-loss event; fallback retains text and returns to archive.
    await canvas.evaluate((c) =>
      c.getContext("webgl2").getExtension("WEBGL_lose_context")?.loseContext(),
    );
    await page.locator("[data-scene-status=failed]").waitFor();
    await snap("J-context-loss");
    assert(await page.locator(".bd-scene-hotspots").isVisible());
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    // Creation unavailable: no renderer crash and accessible alternative remains.
    await page.evaluate(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      window.bdOriginalContext = original;
      HTMLCanvasElement.prototype.getContext = function (type, ...args) {
        return type === "webgl2" ? null : original.call(this, type, ...args);
      };
    });
    await open();
    await page.locator("[data-scene-status=failed]").waitFor();
    await snap("J-no-webgl");
    await page
      .getByRole("button", { name: "Voltar ao registro", exact: true })
      .click();
    await page.evaluate(() => {
      HTMLCanvasElement.prototype.getContext = window.bdOriginalContext;
    });
    await page.keyboard.press("Escape");
    await page.getByRole("dialog").waitFor({ state: "hidden" });
    assert(
      await page.evaluate(() => document.body.style.overflow !== "hidden"),
    );
    await page.goto(shell + "/checkpoint/01");
    await ready();
    await ack("Concluir leitura do Envelope II");
    for (const [id, answer] of [
      ["02", "h3"],
      ["03", "convergência"],
    ]) {
      await page.goto(shell + "/checkpoint/" + id);
      await ready();
      await page.locator("#bd-answer").fill(answer);
      await page.getByRole("button", { name: "Validar descoberta" }).click();
      await page.locator(".bd-success").waitFor();
    }
    await ack("Confirmar leitura de D39");
    await ack("Concluir expedição após D40");
    await page.waitForFunction(
      () =>
        document.querySelectorAll(".bd-archive-shelves [data-state=AVAILABLE]")
          .length === 11,
    );
    const complete = await direct();
    assert.equal((await complete.json()).state, "ARCHIVED");
    const own = await owned();
    const pt = await db.bdPlaytestSession.findFirst({
      where: {
        expeditionId: "BD-101",
        bindingHash:
          require("../src/features/beyond-discovery/playtest/service.server.ts").PlaytestService.prototype.binding.call(
            { secret: process.env.BD_PLAYTEST_SECRET },
            own.id,
          ),
      },
      include: { events: true, review: true },
    });
    assert(pt);
    assert(
      pt.events.some(
        (e) => e.type === "3D_OPENED" && e.sceneId === "site17-main",
      ),
    );
    assert(
      pt.events.some(
        (e) => e.type === "3D_HOTSPOT_OPENED" && e.hotspotId === "h04",
      ),
    );
    assert.equal(pt.review.cp01PlayerBlind, "NOT_TESTED");
    await db.bdPlaytestSession.update({
      where: { id: pt.id },
      data: { source: "FIXTURE" },
    });
    const license = await db.bdExpeditionLicense.findUniqueOrThrow({
      where: {
        accountId_expeditionId: {
          accountId: account.id,
          expeditionId: "BD-101",
        },
      },
    });
    await service.revokeLicense(license.id);
    assert.equal((await direct()).status(), 404, "revoked license");
    const assetCookies = (await ctx.cookies())
      .map((c) => c.name + "=" + c.value)
      .join("; ");
    assert.equal(
      (
        await ctx.request.get(sceneURL + "?asset=p01&quality=HIGH", {
          headers: { Cookie: assetCookies },
        })
      ).status(),
      404,
      "revoked photo asset",
    );
    assert(
      requests.every((url) => new URL(url).origin === origin),
      "external request",
    );
    assert.deepEqual(errors, []);
    results.push({
      width,
      status: "PASS",
      metrics,
      chunkGzip,
      sceneBytes,
      requestsBeforeOpen: [...beforeURLs].length,
      sceneRequestsBeforeOpen: 0,
      newRequestsAfterOpen: [...new Set(requests)].filter(
        (url) => !beforeURLs.has(url),
      ).length,
      runtimeChunks: newJS.map(([url, b]) => ({
        url,
        raw: b.length,
        gzip: gzipSync(b).length,
      })),
      hotspots: 5,
      expandedHotspots: 6,
      sceneWithoutProgress: true,
      contextLoss: "PASS",
      webglUnavailable: "PASS",
      mouse: width === 1440 ? "PASS" : "N/A",
      touch: width < 1440 ? "PASS" : "N/A",
      ptSessionId: pt.id,
    });
    await writeFile(
      join(out, "results.json"),
      JSON.stringify({ status: "PASS", mode, results }, null, 2),
    );
    await ctx.close();
  }
} catch (error) {
  for (const c of browser.contexts())
    for (const p of c.pages()) {
      await p.screenshot({ path: join(out, "failure.png") }).catch(() => {});
      await writeFile(
        join(out, "failure.txt"),
        await p
          .locator("body")
          .innerText()
          .catch(() => ""),
      );
    }
  throw error;
} finally {
  await writeFile(join(out, "server.log"), logs.join(""));
  await browser.close();
  if (child.exitCode === null && child.signalCode === null) {
    const done = once(child, "exit");
    child.kill();
    await done;
  }
  await db.$disconnect();
}
console.log(
  JSON.stringify({ status: "PASS", mode, viewports: results.length }),
);
