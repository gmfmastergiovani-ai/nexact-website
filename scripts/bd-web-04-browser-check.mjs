import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.BD_BASE_URL || "http://127.0.0.1:3108";
const output = resolve("docs/bd-web-04/evidence");
await mkdir(output, { recursive: true });
const shell = "/beyonddiscovery/archive/bd-101",
  cp = (id) => shell + "/checkpoint/" + id;
const key = "beyond-discovery:canonical:v2:BD-101";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const results = [];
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
    page.setDefaultTimeout(20000);
    page.setDefaultNavigationTimeout(60000);
    const errors = [],
      external = new Set();
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    page.on("request", (r) => {
      if (!r.url().startsWith(origin) && !r.url().startsWith("data:"))
        external.add(r.url());
    });
    async function snap(name) {
      await page.waitForLoadState("networkidle");
      if (await page.locator(".bd-workspace").count())
        await page
          .locator('.bd-workspace[data-authority-ready="true"]')
          .waitFor();
      assert.equal(await page.locator("h1").count(), 1);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        "overflow",
      );
      const tiny = await page
        .locator(
          "#conteudo-principal button:visible,#conteudo-principal input:visible,.bd-shell-nav a:visible,.bd-button:visible,.bd-header a:visible",
        )
        .evaluateAll((xs) =>
          xs
            .filter((x) => x.getBoundingClientRect().height < 44)
            .map((x) => x.textContent),
        );
      assert.deepEqual(tiny, [], "touch targets");
      await page.screenshot({
        path: resolve(output, viewport.name + "-" + name + ".png"),
        fullPage: true,
      });
    }
    async function hints() {
      for (const name of ["Preciso de uma pista", "Preciso de mais ajuda"]) {
        await page.getByRole("button", { name, exact: true }).click();
        await page
          .getByRole("button", { name, exact: true })
          .waitFor({ state: "hidden" });
      }
      await page
        .getByRole("button", { name: "Mostrar última pista", exact: true })
        .click();
      assert.equal(await page.locator(".bd-hints li").count(), 2);
      await page
        .getByRole("button", { name: "Voltar à investigação", exact: true })
        .click();
      assert.equal(await page.locator(".bd-hints li").count(), 2);
      await page
        .getByRole("button", { name: "Mostrar última pista", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Sim, revelar Hint 3", exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelectorAll(".bd-hints li").length === 3,
      );
      const text = await page.locator(".bd-hints").innerText();
      assert(
        !/1[.,]40|H-3|converg[eê]ncia/i.test(text),
        "literal answer in hints",
      );
    }
    async function answer(value) {
      await page.locator("#bd-answer").fill(value);
      await page.getByRole("button", { name: "Validar descoberta" }).click();
    }
    async function acknowledge(name) {
      await page.getByRole("button", { name, exact: true }).click();
      await page
        .getByRole("button", { name: "Sim, concluir leitura", exact: true })
        .click();
      await page
        .getByRole("group", { name: "Confirmar leitura física", exact: true })
        .waitFor({ state: "hidden" });
    }
    await page.goto(origin + "/beyonddiscovery");
    await snap("landing");
    await page.evaluate(() => {
      localStorage.setItem(
        "beyond-discovery:p0:v1:BD-101",
        JSON.stringify({
          version: 1,
          completed: ["01"],
          hints: {},
          ending: "publish",
        }),
      );
      localStorage.setItem("beyond-discovery:canonical:v2:OTHER", "sentinel");
    });
    await page
      .getByRole("link", { name: "Acessar Expedition Archive" })
      .click();
    await page.waitForURL(origin + "/beyonddiscovery/archive");
    await snap("archive");
    await page.getByRole("link", { name: "Access Expedition" }).click();
    await page.waitForURL(origin + shell);
    await page.locator(".bd-stages").waitFor();
    await snap("initial");
    assert.equal(
      await page.locator(".bd-stages [data-state=LOCKED]").count(),
      4,
    );
    assert(!(await page.locator("body").innerText()).includes("D27"));
    await page.goto(origin + cp("02"));
    await snap("locked-deep-link");
    assert.equal(await page.locator("#bd-answer").count(), 0);
    assert(!(await page.locator("body").innerText()).includes("D22 R2"));
    await page.goto(origin + cp("01"));
    await snap("checkpoint");
    for (const word of ["CAMPO-42", "H-3", "convergência", "1,40"])
      assert(
        !(await page.content()).includes(word),
        "initial HTML leak " + word,
      );
    for (const src of await page
      .locator("script[src]")
      .evaluateAll((xs) => xs.map((x) => x.src))) {
      const text = await (await context.request.get(src)).text();
      for (const word of ["CAMPO-42", "H-3", "convergencia das referencias"])
        assert(!text.includes(word), "client bundle leak " + word);
    }
    await answer("1,3499");
    await page.getByText("Os registros ainda não se alinham.").waitFor();
    await hints();
    await snap("hints");
    await page.reload();
    await page.waitForFunction(
      () => document.querySelectorAll(".bd-hints li").length === 3,
    );
    await answer("1,40");
    await page.locator(".bd-success").waitFor();
    await page
      .getByRole("button", { name: "Ver conteúdo desbloqueado" })
      .click();
    assert(await page.getByText("D15–D21", { exact: true }).isVisible());
    assert.equal(await page.getByText("D27–D38", { exact: true }).count(), 0);
    await snap("cp01-unlocked");
    await page.goto(origin + shell);
    await acknowledge("Concluir leitura do Envelope II");
    await page
      .getByRole("navigation", { name: "Checkpoints", exact: true })
      .getByRole("link", { name: /CHECKPOINT 02/ })
      .click();
    await answer("H4");
    await page.getByText("Os registros ainda não se alinham.").waitFor();
    await hints();
    await answer("h3");
    await page.locator(".bd-success").waitFor();
    assert(await page.getByText("D27–D38", { exact: true }).isVisible());
    assert.equal(await page.getByText("D39", { exact: true }).count(), 0);
    await snap("cp02-unlocked");
    await page.goto(origin + shell);
    await page
      .getByRole("navigation", { name: "Checkpoints", exact: true })
      .getByRole("link", { name: /CHECKPOINT 03/ })
      .click();
    await answer("ponto");
    await page.getByText("Os registros ainda não se alinham.").waitFor();
    await hints();
    await answer("As referências independentes convergem para o mesmo ponto.");
    await page.locator(".bd-success").waitFor();
    assert(await page.getByText("D39", { exact: true }).isVisible());
    assert.equal(await page.getByText("D40", { exact: true }).count(), 0);
    await snap("cp03-unlocked");
    await acknowledge("Confirmar leitura de D39");
    assert(await page.getByText("D40", { exact: true }).isVisible());
    await acknowledge("Concluir expedição após D40");
    await page
      .getByText(
        "Expedição concluída. O encerramento documental termina em D40.",
        { exact: true },
      )
      .waitFor();
    await page.reload();
    await page
      .getByText(
        "Expedição concluída. O encerramento documental termina em D40.",
        { exact: true },
      )
      .waitFor();
    assert.equal(
      await page.locator(".bd-stages [data-state=COMPLETED]").count(),
      5,
    );
    assert.equal(await page.locator("audio").count(), 0);
    await snap("complete");
    await page
      .getByRole("button", {
        name: "Reiniciar progresso da expedição",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Cancelar", exact: true }).click();
    assert.equal(
      await page.locator(".bd-stages [data-state=COMPLETED]").count(),
      5,
    );
    await page
      .getByRole("button", {
        name: "Reiniciar progresso da expedição",
        exact: true,
      })
      .click();
    await page
      .getByRole("button", { name: "Sim, apagar progresso", exact: true })
      .click();
    await page
      .getByText("Progresso da expedição reiniciado.", { exact: true })
      .waitFor();
    await page.goto(origin + shell);
    await snap("reset");
    assert.equal(
      await page.locator(".bd-stages [data-state=LOCKED]").count(),
      4,
    );
    assert.equal(
      await page.evaluate((k) => localStorage.getItem(k), key),
      null,
    );
    assert.equal(
      await page.evaluate(() =>
        localStorage.getItem("beyond-discovery:canonical:v2:OTHER"),
      ),
      "sentinel",
    );
    await page
      .getByRole("navigation", { name: "Áreas da expedição" })
      .getByRole("link", { name: "Hints", exact: true })
      .click();
    await page.locator("#bd-hints").waitFor();
    assert(page.url().endsWith("/checkpoint/01#bd-hints"));
    await page.keyboard.press("Tab");
    assert(await page.evaluate(() => document.activeElement !== document.body));
    assert.deepEqual(errors, []);
    assert.equal(external.size, 0);
    results.push({
      viewport,
      status: "PASS",
      flow: "legacy isolation, landing, archive, locked deep link, CP01/02/03 incorrect/correct, 3 progressive hints each with confirmation/cancel, physical acknowledgements, D27/D39/D40 unlock, persistence, completion, reset/cancel, cross-expedition isolation, mobile hints navigation",
      screenshots: 11,
      overflow: false,
      consoleErrors: [...errors],
      externalRequests: [...external],
    });
    for (const path of [cp("99"), "/beyonddiscovery/archive/unknown"]) {
      await page.goto(origin + path);
      await page
        .getByRole("heading", { name: "Este caminho não está no arquivo." })
        .waitFor();
    }
    await context.close();
  }
  const context = await browser.newContext(),
    page = await context.newPage();
  await page.goto(origin + cp("01"));
  await page.locator("#bd-answer").waitFor();
  await page.locator('.bd-workspace[data-authority-ready="true"]').waitFor();
  await context.setOffline(true);
  await page.locator("#bd-answer").fill("1.4");
  await page.getByRole("button", { name: "Validar descoberta" }).click();
  await page
    .locator("#bd-result")
    .filter({ hasText: "Não foi possível conectar." })
    .waitFor();
  await context.setOffline(false);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new Error("blocked");
    };
  });
  await page
    .getByRole("button", { name: "Preciso de uma pista", exact: true })
    .click();
  await page.getByText("O navegador não permitiu salvar o cache.").waitFor();
  assert.equal(await page.locator(".bd-hints li").count(), 1);
  results.push({
    test: "offline and storage failure recovery",
    status: "PASS",
  });
  await page.goto(origin + "/");
  await page
    .getByRole("link", { name: "Baixar NexactCAD", exact: true })
    .first()
    .waitFor();
  assert.equal(
    await page.title(),
    "NexactCAD Beta — Download oficial e novidades",
  );
  results.push({ test: "NEXACT homepage preserved", status: "PASS" });
  await context.close();
  await writeFile(
    resolve(output, "browser-results.json"),
    JSON.stringify(
      { date: new Date().toISOString(), origin, results },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
