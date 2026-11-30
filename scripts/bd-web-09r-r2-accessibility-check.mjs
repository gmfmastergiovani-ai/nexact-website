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
  await page.route("**/scene/site17-main", (r) =>
    r.fulfill({ status: 503, body: "Temporarily unavailable" }),
  );
  const open = page.getByRole("button", { name: "Abrir reconstrução 3D" });
  await open.focus();
  await page.keyboard.press("Enter");
  await page.locator("[data-scene-status=failed]").waitFor();
  await page.screenshot({
    path: "docs/bd-web-09r-r2/evidence/preview/loading-failure.png",
  });
  await page.unroute("**/scene/site17-main");
  await page.getByRole("button", { name: "Tentar abrir novamente" }).click();
  await page.locator("[data-scene-status=ready]").waitFor();
  await page
    .getByRole("button", { name: "Voltar ao registro", exact: true })
    .focus();
  for (const key of ["Tab", "Shift+Tab"]) {
    await page.keyboard.press(key);
    assert(
      await page
        .getByRole("dialog")
        .evaluate((d) => d.contains(document.activeElement)),
    );
  }
  await page.locator(".bd-scene canvas").focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Tab");
  assert(
    !(await page
      .locator(".bd-scene canvas")
      .evaluate((c) => c === document.activeElement)),
    "canvas releases Tab",
  );
  await page
    .getByRole("button", { name: "Voltar ao registro", exact: true })
    .click();
  assert.equal(
    await page.evaluate(() => document.activeElement?.textContent?.trim()),
    "Abrir reconstrução 3D",
  );
  await open.click();
  await page.locator("[data-scene-status=ready]").waitFor();
  await page
    .getByLabel("Estação interior", { exact: true })
    .selectOption("burial");
  await page.getByLabel("Qualidade da reconstrução").selectOption("LOW");
  await page.waitForFunction(
    () =>
      document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
      "ready",
  );
  await page.locator(".bd-scene canvas").evaluate((c) => {
    window.r1Context = c.getContext("webgl2");
    window.r1Extension = window.r1Context.getExtension("WEBGL_lose_context");
    window.r1Extension.loseContext();
  });
  await page.locator("[data-scene-status=failed]").waitFor();
  await page.evaluate(() => window.r1Extension.restoreContext());
  await page.getByRole("button", { name: "Tentar abrir novamente" }).click();
  await page.locator("[data-scene-status=ready]").waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
      "ready",
  );
  assert.equal(
    await page.getByLabel("Estação interior", { exact: true }).inputValue(),
    "burial",
  );
  assert.equal(
    await page.getByLabel("Qualidade da reconstrução").inputValue(),
    "LOW",
  );
  assert.equal(
    await page.locator(".bd-scene canvas").getAttribute("data-mode"),
    "INTERIOR",
  );
  await page
    .getByRole("button", { name: "Voltar ao registro", exact: true })
    .click();
  await page.route("**/scene/site17-main?asset=*", (r) => r.abort());
  await page.getByRole("button", { name: "Abrir reconstrução 3D" }).click();
  await page.locator("[data-scene-status=ready]").waitFor();
  await page.waitForFunction(
    () =>
      document.querySelector(".bd-scene canvas")?.dataset.detailStatus ===
      "fallback",
  );
  await page.screenshot({
    path: "docs/bd-web-09r-r2/evidence/preview/material-fallback.png",
  });
  await page
    .getByRole("button", { name: "Voltar ao registro", exact: true })
    .click();
  await page.unroute("**/scene/site17-main?asset=*");
  await page.keyboard.press("Escape");
  assert(await page.evaluate(() => document.body.style.overflow !== "hidden"));
  const after = await (
    await context.request.get(url, { headers: { Cookie: cookie } })
  ).json();
  assert.equal(after.revision, before.revision);
  assert.equal(after.epoch, before.epoch);
  await writeFile(
    "docs/bd-web-09r-r2/evidence/preview/keyboard-and-failure.json",
    JSON.stringify(
      {
        status: "PASS",
        keyboardOpen: true,
        loadingFailure: true,
        retryRecovered: true,
        tabReleased: true,
        focusRestored: true,
        progressUnchanged: true,
        contextLossRecoveryModeStationQuality: true,
      },
      null,
      2,
    ),
  );
  console.log("Keyboard / loading failure / retry / progress: PASS");
} finally {
  await browser.close();
}
