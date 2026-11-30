import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = "http://127.0.0.1:3113",
  output = resolve("docs/bd-web-05/evidence");
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
let child;
const results = [];
try {
  for (const scenario of [
    { name: "missing-secret", env: { BD_PROGRESS_SECRET: "" } },
    {
      name: "production-memory-denied",
      env: { BD_PROGRESS_REPOSITORY: "single-process-memory" },
    },
    { name: "missing-repository", env: { DATABASE_URL: "" } },
    {
      name: "unreachable-repository",
      env: {
        DATABASE_URL:
          "postgresql://unavailable:unavailable@127.0.0.1:1/bd_unavailable",
      },
    },
  ]) {
    child = spawn(
      process.execPath,
      [
        require.resolve("next/dist/bin/next"),
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3113",
      ],
      {
        windowsHide: true,
        env: {
          ...process.env,
          NODE_ENV: "production",
          BD_PROGRESS_REPOSITORY: "postgres",
          ...scenario.env,
        },
        stdio: "ignore",
      },
    );
    let ready = false;
    for (let i = 0; i < 60; i++) {
      try {
        ready = (
          await fetch(origin + "/beyonddiscovery", {
            signal: AbortSignal.timeout(1000),
          })
        ).ok;
        if (ready) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 500));
    }
    assert(ready, "public landing remains available");
    const context = await browser.newContext(),
      page = await context.newPage();
    await page.goto(origin + "/beyonddiscovery/archive/bd-101/checkpoint/01");
    await page
      .getByText("Não foi possível validar agora.", { exact: false })
      .waitFor();
    assert.equal(
      await page
        .getByRole("button", { name: "Validar descoberta" })
        .isEnabled(),
      false,
    );
    assert.equal(await page.locator(".bd-success").count(), 0);
    assert.equal(
      await page.locator(".bd-stages [data-state=LOCKED]").count(),
      4,
    );
    await page.screenshot({
      path: resolve(output, scenario.name + ".png"),
      fullPage: true,
    });
    await context.close();
    const exited = once(child, "exit");
    child.kill();
    await exited;
    child = undefined;
    results.push({
      test: scenario.name,
      status: "PASS",
      publicLanding: true,
      authoritativeUnlock: false,
    });
  }
  const markers = [
    "BD_PROGRESS_SECRET",
    "createHmac",
    "cp03Policy",
    "referencias independentes convergindo para um mesmo ponto",
    "Comece pela indicação da parede oeste",
    process.env.BD_PROGRESS_SECRET,
  ].filter(Boolean);
  let scanned = 0;
  async function scan(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const p = resolve(dir, entry.name);
      if (entry.isDirectory()) await scan(p);
      else if (/\.(js|map)$/.test(entry.name)) {
        const text = await readFile(p, "utf8");
        scanned++;
        for (const marker of markers)
          assert(!text.includes(marker), "Sensitive marker in client asset");
      }
    }
  }
  await scan(resolve(".next/static"));
  results.push({
    test: "Production client bundle scan",
    status: "PASS",
    files: scanned,
    sensitiveMarkersFound: 0,
  });
  await writeFile(
    resolve(output, "security-results.json"),
    JSON.stringify({ date: new Date().toISOString(), results }, null, 2),
  );
  console.log(JSON.stringify(results, null, 2));
} finally {
  if (child?.exitCode === null) {
    const ended = once(child, "exit");
    child.kill();
    await ended;
  }
  await browser.close();
}
