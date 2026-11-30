import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = "http://127.0.0.1:3108",
  shell = "/beyonddiscovery/archive/bd-101",
  out = "docs/bd-web-06/evidence/preview";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true }),
  results = [];
try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    const context = await browser.newContext({ viewport }),
      page = await context.newPage(),
      errors = [];
    page.setDefaultTimeout(45000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await page.goto(origin + "/beyonddiscovery");
    await page
      .getByRole("link", { name: "Acessar Expedition Archive" })
      .click();
    await page.getByRole("link", { name: "Access Expedition" }).click();
    await page.locator("[data-archive-ready=true]").waitFor();
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    assert.equal(await page.locator("main").count(), 1);
    assert.equal(await page.locator("header").count(), 1);
    assert.equal(await page.locator("link[rel=manifest]").count(), 0);
    assert(!(await page.title()).includes("NEXACT"));
    assert(!(await page.locator("body").innerText()).includes("NexactCAD"));
    assert.equal(
      await page.locator(".bd-archive-shelves [data-state=AVAILABLE]").count(),
      3,
    );
    await page
      .getByRole("button", {
        name: "Abrir imagem: A mesa de investigação",
        exact: true,
      })
      .click();
    await page
      .getByRole("dialog")
      .locator("img")
      .evaluate((i) => i.decode());
    await page.keyboard.press("Escape");
    await page.goto(origin + shell + "/checkpoint/01");
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    await page.locator("[data-archive-ready=true]").waitFor();
    assert.equal(await page.locator("#bd-answer").count(), 1);
    await page.reload();
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    assert.equal(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      true,
    );
    assert.deepEqual(errors, []);
    await page.screenshot({
      path: out + "/" + viewport.width + "-checkpoint.png",
      fullPage: true,
    });
    await page.goto(origin + "/");
    await page
      .getByRole("link", {
        name: "Baixar NexactCAD",
        exact: true,
        includeHidden: true,
      })
      .first()
      .waitFor({ state: "attached" });
    assert.equal(
      await page.title(),
      "NexactCAD Beta — Download oficial e novidades",
    );
    assert.equal(await page.locator("header").count(), 1);
    assert.equal(await page.locator(".bd-root").count(), 0);
    results.push({
      viewport,
      status: "PASS",
      media: true,
      refresh: true,
      hostHomepage: true,
      consoleErrors: errors,
    });
    await context.close();
  }
  await writeFile(
    out + "/results.json",
    JSON.stringify(
      {
        origin,
        status: "PASS",
        note: "Navigation/media only, fresh contexts; no reset, fixture deletion, answer submission or restore against preview database.",
        results,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
