import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.BD_BASE_URL || "http://127.0.0.1:3108";
const shell = "/beyonddiscovery/archive/bd-101";
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(45000);
  const errors = [],
    external = [];
  let posts = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().includes("/beyonddiscovery/")) posts++;
    if (!r.url().startsWith(origin) && !r.url().startsWith("data:"))
      external.push(r.url());
  });
  const ready = async () => {
    await page.locator('.bd-workspace[data-authority-ready="true"]').waitFor();
    await page.locator('[data-archive-ready="true"]').waitFor();
    await page.waitForLoadState("networkidle");
  };
  await page.goto(origin + shell);
  await ready();
  const initialPosts = posts;
  await page.waitForTimeout(1500);
  assert.equal(posts, initialPosts, "unexpected idle recovery loop");
  await page
    .getByRole("button", {
      name: "Abrir imagem: A mesa de investigação",
      exact: true,
    })
    .click();
  await page
    .getByRole("dialog")
    .locator("img")
    .evaluate((img) => img.decode());
  await page.keyboard.press("Escape");
  await page.goto(origin + shell + "/checkpoint/01");
  await ready();
  await page.locator("#bd-answer").fill("1.4");
  await page.getByRole("button", { name: "Validar descoberta" }).click();
  await page.locator(".bd-success").waitFor();
  await ready();
  assert.equal(
    await page.locator('.bd-archive-shelves [data-state="AVAILABLE"]').count(),
    4,
  );
  await page.reload();
  await ready();
  await page.locator(".bd-success").waitFor();
  assert.equal(
    await page.locator('.bd-archive-shelves [data-state="AVAILABLE"]').count(),
    4,
  );
  assert.equal(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
    0,
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await page
    .locator('[data-record="fa-04"]')
    .evaluate((el) => el.scrollIntoView({ block: "start" }));
  await page.screenshot({
    path: "docs/bd-web-05/evidence/preview-durable.png",
  });
  const result = {
    date: new Date().toISOString(),
    origin,
    status: "PASS",
    authorityReady: true,
    mediaOpened: true,
    checkpointUnlock: true,
    refreshPreserved: true,
    initialPosts,
    idleRequests: 0,
    consoleErrors: errors,
    externalRequests: external,
  };
  await writeFile(
    "docs/bd-web-05/evidence/preview-results.json",
    JSON.stringify(result, null, 2),
  );
  console.log(JSON.stringify(result, null, 2));
} finally {
  await browser.close();
}
