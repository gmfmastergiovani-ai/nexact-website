import { createRequire } from "node:module";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright"),
  access = JSON.parse(
    await readFile(
      join(tmpdir(), "bd-web07-preview-access/access.json"),
      "utf8",
    ),
  );
assert(access.testOnly);
const origin = "http://127.0.0.1:3108",
  base = "/beyonddiscovery",
  out = "docs/bd-web-08/evidence/preview";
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
    await page.goto(origin + base + "/archive/bd-101");
    await page
      .getByRole("heading", { name: "Sua expedição começa no mundo físico." })
      .waitFor();
    await page
      .getByRole("link", { name: "Entrar na conta", exact: true })
      .click();
    await page.locator("[name=email]").fill(access.email);
    await page.locator("[name=password]").fill(access.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(origin + base + "/account");
    await page.getByRole("link", { name: "Abrir expedição" }).click();
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    await page.locator("[data-archive-ready=true]").waitFor();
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
    await page.reload();
    await page.locator("[data-archive-ready=true]").waitFor();
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await page.screenshot({
      path: out + "/" + viewport.width + "-expedition.png",
      fullPage: true,
    });
    await page.goto(origin + base + "/archive/bd-101/checkpoint/01");
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    if (
      await page
        .getByRole("button", { name: "Preciso de uma pista", exact: true })
        .count()
    ) {
      await page
        .getByRole("button", { name: "Preciso de uma pista", exact: true })
        .click();
      await page.waitForFunction(
        () => document.querySelectorAll(".bd-hints li").length === 1,
      );
    }
    const revealed = await page.locator(".bd-hints li").count();
    assert(revealed >= 1);
    await page.reload();
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    assert.equal(await page.locator(".bd-hints li").count(), revealed);
    await page.goto(origin + base + "/account");
    await page
      .getByRole("button", { name: "Sair da conta", exact: true })
      .click();
    await page.waitForURL(origin + base + "/account/login");
    await page.locator("[name=email]").fill(access.email);
    await page.locator("[name=password]").fill(access.password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(origin + base + "/account");
    await page.goto(origin + base + "/archive/bd-101/checkpoint/01");
    await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
    assert.equal(await page.locator(".bd-hints li").count(), revealed);
    assert.equal(await page.locator(".bd-playtest").count(), 0);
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
    assert.deepEqual(errors, []);
    results.push({
      viewport,
      status: "PASS",
      licensedLogin: true,
      hints: true,
      logoutLoginRecovery: true,
      playtestOff: true,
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
        status: "PASS",
        results,
        note: "Explicit preview test account; no reset, fixture cleanup or restore against preview.",
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
