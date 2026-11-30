import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const db = new URL(process.env.DATABASE_URL);
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.pathname, "/bd_web04_test");
const origin = "http://127.0.0.1:3113",
  output = "docs/bd-web-09r-r1/evidence/security";
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true }),
  results = [];
let child;
async function stop() {
  const current = child;
  child = undefined;
  if (current && current.exitCode === null && current.signalCode === null) {
    const done = once(current, "exit");
    current.kill();
    await done;
  }
}

try {
  for (const scenario of [
    { name: "production rejects isolated entitlement flag", env: {} },
    { name: "missing signing secret", env: { BD_PROGRESS_SECRET: "" } },
    {
      name: "missing database",
      env: { DATABASE_URL: "", BD_DATABASE_URL: "" },
    },
    {
      name: "unreachable database",
      env: {
        DATABASE_URL: "postgresql://invalid:invalid@127.0.0.1:1/unavailable",
        BD_DATABASE_URL: "",
      },
    },
    {
      name: "production memory denied",
      env: { BD_PROGRESS_REPOSITORY: "single-process-memory" },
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
          BD_RUNTIME_ENV: "production",
          BD_TEST_LEGACY_ENTITLEMENT: "1",
          BD_EMAIL_PROVIDER: "development-file",
          ...scenario.env,
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let log = "";
    child.stdout.on("data", (b) => (log += b));
    child.stderr.on("data", (b) => (log += b));
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) throw Error(log.slice(-500));
      try {
        if ((await fetch(origin + "/beyonddiscovery")).ok) break;
      } catch {}
      await new Promise((r) => setTimeout(r, 500));
    }
    const reservedScene = await fetch(
      origin + "/beyonddiscovery/archive/bd-101/scene/site17-main",
    );
    assert.equal(
      reservedScene.status,
      404,
      "scene fails closed: " + scenario.name,
    );
    const context = await browser.newContext(),
      page = await context.newPage();
    page.setDefaultTimeout(30000);
    assert.equal((await page.goto(origin + "/beyonddiscovery")).status(), 200);
    await page
      .getByRole("link", { name: "Acessar Expedition Archive" })
      .waitFor();
    await page.goto(origin + "/beyonddiscovery/archive/bd-101/checkpoint/01");
    await page
      .getByRole("heading", { name: "Sua expedição começa no mundo físico." })
      .waitFor();
    assert.equal(await page.locator("#bd-answer").count(), 0);
    assert.equal(await page.locator("#bd-field").count(), 0);
    assert.equal(
      (
        await context.request.get(
          origin + "/beyonddiscovery/archive/bd-101/media/fa-02",
        )
      ).status(),
      404,
    );
    const text = await page.content();
    assert(!/H-3|convergencia das referencias|D22 R2/.test(text));
    await page.goto(origin + "/beyonddiscovery/account/login");
    await page.locator("[name=password]").waitFor();
    for (const src of await page
      .locator("script[src]")
      .evaluateAll((xs) => xs.map((x) => x.src))) {
      const script = await (await context.request.get(src)).text();
      for (const marker of [
        "bd-scrypt-v1",
        "BD_PROGRESS_SECRET",
        "BD_EMAIL_OUTBOX_DIR",
        "codeHash",
        "passwordHash",
      ])
        assert(!script.includes(marker), "server detail leaked: " + marker);
      if (process.env.BD_PROGRESS_SECRET)
        assert(!script.includes(process.env.BD_PROGRESS_SECRET));
    }
    let captured;
    page.on("request", (r) => {
      if (r.method() === "POST" && r.headers()["next-action"]) captured = r;
    });
    await page
      .locator("[name=email]")
      .fill("nonexistent-security@example.test");
    await page.locator("[name=password]").fill("Invalid password 07");
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.getByRole("status").waitFor();
    assert(captured);
    const headers = {
      ...(await captured.allHeaders()),
      origin: "https://untrusted.example.test",
    };
    delete headers.host;
    delete headers["content-length"];
    const response = await context.request.post(captured.url(), {
      headers,
      data: captured.postData(),
    });
    assert(response.status() >= 400, "CSRF cross-origin action accepted");
    results.push({
      test: scenario.name,
      status: "PASS",
      landing: true,
      premium: false,
      media: false,
      csrfRejected: true,
    });
    await context.close();
    await stop();
    console.log(scenario.name + ": PASS");
  }
  await writeFile(
    output + "/results.json",
    JSON.stringify({ status: "PASS", results }, null, 2),
  );
} finally {
  await browser.close();
  await stop();
}
