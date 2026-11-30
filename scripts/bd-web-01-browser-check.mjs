import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.BD_BASE_URL || "http://127.0.0.1:3107";
const output = resolve(
  process.env.BD_EVIDENCE_DIR || "docs/bd-web-01/evidence",
);
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const results = [];
const routes = [
  "/beyonddiscovery",
  "/beyonddiscovery/archive",
  "/beyonddiscovery/archive/bd-101",
  "/beyonddiscovery/archive/bd-101/checkpoint/01",
];
try {
  for (const viewport of [
    { name: "mobile", width: 390, height: 844 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1440, height: 900 },
  ]) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const errors = [];
    const external = new Set();
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("request", (request) => {
      if (
        !request.url().startsWith(origin) &&
        !request.url().startsWith("data:")
      )
        external.add(new URL(request.url()).origin);
    });
    for (const [index, path] of routes.entries()) {
      const response = await page.goto(origin + path);
      await page.waitForLoadState("networkidle");
      assert.equal(response.status(), 200);
      assert.equal(await page.locator("h1").count(), 1);
      assert.equal(await page.locator("main").count(), 1);
      assert(!(await page.title()).includes("NEXACT"));
      assert(
        !(await page.locator("body").innerText()).includes("Baixar NexactCAD"),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "horizontal overflow",
      );
      const small = await page
        .locator(
          "button:visible,input:visible,.bd-header a:visible,.bd-button:visible",
        )
        .evaluateAll((elements) =>
          elements
            .filter((element) => element.getBoundingClientRect().height < 44)
            .map((element) => element.textContent),
        );
      // Logo is a typographic link; all critical task controls must be at least 44px.
      assert(
        small.every((text) => text.includes("BEYOND")),
        "undersized critical touch target",
      );
      if (index === 3) {
        assert(
          !(await page.content()).includes("CAMPO-42"),
          "answer leaked into initial HTML/RSC",
        );
        const scripts = await page
          .locator("script[src]")
          .evaluateAll((elements) => elements.map((element) => element.src));
        for (const url of scripts)
          assert(
            !(await (await context.request.get(url)).text()).includes(
              "CAMPO-42",
            ),
            "answer leaked in client bundle",
          );
      }
      await page.screenshot({
        path: resolve(output, viewport.name + "-" + index + ".png"),
        fullPage: true,
      });
    }
    await page.goto(origin + routes[0]);
    await page
      .getByRole("link", { name: "Acessar Expedition Archive" })
      .click();
    await page.getByRole("link", { name: "Access Expedition" }).click();
    await page.locator(".bd-stages [data-state=AVAILABLE]").waitFor();
    assert.equal(
      await page.locator(".bd-stages [data-state=LOCKED]").count(),
      4,
    );
    await page
      .getByRole("navigation", { name: "Áreas da expedição" })
      .getByRole("link", { name: "Hints", exact: true })
      .click();
    await page.locator("#bd-hints").waitFor();
    assert(page.url().endsWith("/checkpoint/01#bd-hints"));
    assert.equal(await page.locator("audio").count(), 0);
    const hints = page.locator(".bd-hints li");
    assert.equal(await hints.count(), 0);
    assert(await page.getByText("Bloqueado · Verifique").isVisible());
    await page.getByLabel("Código de demonstração").fill("ERRADO");
    await page.getByRole("button", { name: "Validar registro" }).click();
    await page.getByText("Ainda não corresponde.").waitFor();
    assert(!(await page.locator("body").innerText()).includes("CAMPO-42"));
    await page
      .getByRole("button", { name: "Preciso de uma pista", exact: true })
      .click();
    await hints.nth(0).waitFor();
    assert.equal(await hints.count(), 1);
    await page
      .getByRole("button", { name: "Preciso de mais ajuda", exact: true })
      .click();
    await hints.nth(1).waitFor();
    assert.equal(await hints.count(), 2);
    await page
      .getByRole("button", { name: "Mostrar última pista", exact: true })
      .click();
    assert.equal(await hints.count(), 2);
    await page
      .getByRole("button", { name: "Sim, revelar Hint 3", exact: true })
      .click();
    await hints.nth(2).waitFor();
    await page.screenshot({
      path: resolve(output, viewport.name + "-hints.png"),
      fullPage: true,
    });
    await page.reload();
    await hints.nth(2).waitFor();
    await page.getByLabel("Código de demonstração").fill("CAMPO-42");
    await page.getByRole("button", { name: "Validar registro" }).click();
    await page.getByText("CHECKPOINT VERIFIED", { exact: false }).waitFor();
    await page
      .getByRole("button", { name: "Ver conteúdo desbloqueado" })
      .click();
    assert(
      await page.getByText("Validação concluída. Este registro").isVisible(),
    );
    assert.equal(
      await page.locator(".bd-stages [data-state=COMPLETE]").count(),
      1,
    );
    assert.equal(
      await page.locator(".bd-stages [data-state=AVAILABLE]").count(),
      1,
    );
    await page
      .getByRole("navigation", { name: "Áreas da expedição" })
      .getByRole("link", { name: "Media", exact: true })
      .click();
    const audio = page.locator("audio");
    await audio.waitFor();
    await audio.evaluate(async (element) => {
      await element.play();
    });
    await page.waitForFunction(
      () => document.querySelector("audio").currentTime > 0.1,
    );
    assert.equal(await audio.evaluate((element) => element.duration), 3);
    await audio.evaluate((element) => element.pause());
    await page.getByText("Descrição do áudio", { exact: true }).click();
    await page
      .getByText("Sinal sintetizado de três segundos", { exact: false })
      .waitFor();
    await page.screenshot({
      path: resolve(output, viewport.name + "-media.png"),
      fullPage: true,
    });
    await page.getByRole("button", { name: "PUBLISH", exact: true }).click();
    await page.getByText("Escolha PUBLISH registrada").waitFor();
    await page.reload();
    await page.getByText("Escolha PUBLISH registrada").waitFor();
    await page.screenshot({
      path: resolve(output, viewport.name + "-unlocked.png"),
      fullPage: true,
    });
    await page
      .getByRole("button", {
        name: "Reiniciar progresso da expedição",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
    assert(await page.getByText("Escolha PUBLISH registrada").isVisible());
    await page
      .getByRole("button", {
        name: "Reiniciar progresso da expedição",
        exact: true,
      })
      .click();
    await page
      .getByRole("button", { name: "Sim, apagar progresso", exact: true })
      .click();
    await page.getByLabel("Código de demonstração").waitFor();
    assert.equal(await hints.count(), 0);
    assert(await page.getByText("Bloqueado · Verifique").isVisible());
    await page.reload();
    await page.getByLabel("Código de demonstração").waitFor();
    assert.equal(await hints.count(), 0);
    assert.equal(await page.locator("audio").count(), 0);
    assert.equal(
      await page.locator(".bd-stages [data-state=LOCKED]").count(),
      4,
    );
    // Keyboard focus and accessible naming of critical controls.
    await page.keyboard.press("Tab");
    assert(await page.evaluate(() => document.activeElement !== document.body));
    const unnamed = await page
      .locator("button:visible")
      .evaluateAll(
        (elements) =>
          elements.filter(
            (element) =>
              !(
                element.textContent.trim() || element.getAttribute("aria-label")
              ),
          ).length,
      );
    assert.equal(unnamed, 0);
    assert.equal(external.size, 0, "unexpected third-party network requests");
    assert.deepEqual(errors, [], "console/page errors on valid routes");
    results.push({
      viewport,
      routes: 4,
      flow: "landing navigation > archive > shell > mobile hints link > audio playback > stage transitions > incorrect > hints 1/2/3 > reload > correct > unlock > ending > reload > cancel reset > reset > reload",
      overflow: false,
      consoleErrors: [...errors],
      externalRequests: [...external],
      status: "PASS",
    });
    // Invalid routes deliberately return HTTP 404, which may produce an expected resource console error.
    for (const path of [
      "/beyonddiscovery/archive/bd-101/checkpoint/99",
      "/beyonddiscovery/archive/bd-999",
      "/beyonddiscovery/unknown",
    ]) {
      await page.goto(origin + path);
      await page
        .getByRole("heading", { name: "Este caminho não está no arquivo." })
        .waitFor();
      assert(
        await page
          .getByRole("link", { name: "Voltar ao Expedition Archive" })
          .isVisible(),
      );
    }
    await context.close();
  }
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(origin + routes[3]);
  await page.getByLabel("Código de demonstração").waitFor();
  await context.setOffline(true);
  await page.getByLabel("Código de demonstração").fill("test");
  await page.getByRole("button", { name: "Validar registro" }).click();
  await page.getByText("Não foi possível conectar.").waitFor();
  results.push({ test: "offline validation recovery", status: "PASS" });
  await context.setOffline(false);
  // Storage failure fallback retains the session and discloses the limitation.
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page
    .getByRole("button", { name: "Preciso de uma pista", exact: true })
    .click();
  await page.getByText("O navegador não permitiu salvar.").waitFor();
  assert.equal(await page.locator(".bd-hints li").count(), 1);
  results.push({ test: "storage unavailable", status: "PASS" });
  await page.goto(origin + "/");
  await page.waitForLoadState("networkidle");
  assert(
    await page
      .getByRole("link", { name: "Baixar NexactCAD", exact: true })
      .first()
      .isVisible(),
  );
  assert.equal(
    await page.title(),
    "NexactCAD Beta — Download oficial e novidades",
  );
  results.push({ test: "NEXACT home chrome preserved", status: "PASS" });
  await context.close();
  await writeFile(
    resolve(output, "browser-results.json"),
    JSON.stringify({ date: new Date().toISOString(), results }, null, 2),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
