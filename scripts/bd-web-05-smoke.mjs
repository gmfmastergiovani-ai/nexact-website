import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE);
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://127.0.0.1:3108/beyonddiscovery/archive/bd-101", {
    timeout: 120000,
  });
  await page
    .locator('[data-archive-ready="true"]')
    .waitFor({ timeout: 120000 });
  await page.locator("#bd-field").scrollIntoViewIfNeeded();
  await mkdir("docs/bd-web-05/evidence", { recursive: true });
  await page.screenshot({ path: "docs/bd-web-05/evidence/smoke-mobile.png" });
  console.log(
    JSON.stringify({
      entries: await page
        .locator(".bd-archive-shelves [data-state=AVAILABLE]")
        .count(),
      errors,
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth,
      ),
    }),
  );
  await writeFile(
    "docs/bd-web-05/evidence/smoke.json",
    JSON.stringify({ errors }),
  );
} finally {
  await browser.close();
}
