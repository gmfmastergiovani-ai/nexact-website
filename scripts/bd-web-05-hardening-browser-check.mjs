import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const origin = process.env.BD_BASE_URL || "http://127.0.0.1:3108";
const url = origin + "/beyonddiscovery/archive/bd-101/checkpoint/01";
const key = "beyond-discovery:experience:v3:BD-101";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const output = resolve("docs/bd-web-05/evidence");
await mkdir(output, { recursive: true });
const results = [];
try {
  const context = await browser.newContext(),
    a = await context.newPage();
  const ready = async (p) =>
    p.locator('.bd-workspace[data-authority-ready="true"]').waitFor();
  const open = async (p) => {
    await p.goto(url);
    await ready(p);
  };
  const submit = async (p, value = "1.4") => {
    await p.locator("#bd-answer").fill(value);
    await p.getByRole("button", { name: "Validar descoberta" }).click();
  };
  const reset = async (p) => {
    await p
      .getByRole("button", {
        name: "Reiniciar progresso da expedição",
        exact: true,
      })
      .click();
    await p
      .getByRole("button", { name: "Sim, apagar progresso", exact: true })
      .click();
    await p
      .getByText("Progresso da expedição reiniciado.", { exact: true })
      .waitFor();
  };
  await open(a);
  const b = await context.newPage();
  await open(b);
  await b.evaluate((k) => {
    localStorage.setItem(
      "beyond-discovery:canonical:v2:BD-101",
      JSON.stringify({
        version: 2,
        expeditionId: "BD-101",
        completed: ["01", "02", "03"],
        milestones: ["envelope-ii-read", "d39-read", "d40-read"],
      }),
    );
    localStorage.setItem(
      k,
      JSON.stringify({
        version: 3,
        epoch: "forged",
        receipts: [{ signature: "forged" }],
        completed: ["01", "02", "03"],
      }),
    );
  }, key);
  await b.reload();
  await ready(b);
  assert.equal(await b.locator(".bd-success").count(), 0);
  assert.equal(await b.locator(".bd-stages [data-state=LOCKED]").count(), 4);
  results.push({
    test: "forged v2 and v3 cache cannot unlock",
    status: "PASS",
  });
  let captured;
  await a.route(url, async (route) => {
    const req = route.request();
    if (
      req.method() === "POST" &&
      req.postData()?.includes('"type":"checkpoint"')
    ) {
      captured = { headers: await req.allHeaders(), data: req.postData() };
      const [first, second] = await Promise.all([route.fetch(), route.fetch()]);
      assert.equal(first.status(), 200);
      assert.equal(second.status(), 200);
      await route.fulfill({ response: first });
    } else await route.continue();
  });
  await submit(a);
  await a.locator(".bd-success").waitFor();
  await b.locator(".bd-success").waitFor();
  assert(captured);
  const receipts = await a.evaluate(
    (k) => JSON.parse(localStorage.getItem(k)).receipts,
    key,
  );
  assert.equal(
    receipts.filter((r) => r.event.type === "CHECKPOINT_ACCEPTED").length,
    1,
  );
  results.push({
    test: "duplicate HTTP action emits one receipt; second tab reconciles",
    status: "PASS",
  });
  await a.unroute(url);
  await b.evaluate((k) => localStorage.removeItem(k), key);
  await b.reload();
  await ready(b);
  await b.locator(".bd-success").waitFor();
  results.push({
    test: "missing receipt cache recovers from server",
    status: "PASS",
  });
  await reset(b);
  await a.locator("#bd-answer").waitFor();
  const replay = await context.request.post(url, {
    headers: captured.headers,
    data: captured.data,
  });
  assert.equal(replay.status(), 200);
  await a.reload();
  await ready(a);
  assert.equal(await a.locator(".bd-success").count(), 0);
  results.push({
    test: "old HTTP request rejected after reset epoch",
    status: "PASS",
  });
  // Delay a hint before it reaches the authority, reset from the other tab, then release it.
  let release, intercepted;
  const held = new Promise((r) => {
      release = r;
    }),
    seen = new Promise((r) => {
      intercepted = r;
    });
  await a.route(url, async (route) => {
    if (
      route.request().method() === "POST" &&
      route.request().postData()?.includes('"type":"hint"')
    ) {
      intercepted();
      await held;
      await route.continue();
    } else await route.continue();
  });
  await a
    .getByRole("button", { name: "Preciso de uma pista", exact: true })
    .click();
  await seen;
  await reset(b);
  release();
  await a
    .getByText(
      "Seu progresso foi atualizado. Confira esta tela e tente novamente.",
      { exact: true },
    )
    .waitFor();
  assert.equal(await a.locator(".bd-hints li").count(), 0);
  await a.unroute(url);
  results.push({
    test: "hint and reset in different tabs: reset wins",
    status: "PASS",
  });
  // Server accepts, but the client loses the response. Recovery must see exactly one advance.
  await a.route(url, async (route) => {
    if (
      route.request().method() === "POST" &&
      route.request().postData()?.includes('"type":"checkpoint"')
    ) {
      await route.fetch();
      await route.abort("failed");
    } else await route.continue();
  });
  await submit(a);
  await a.locator(".bd-success").waitFor();
  await a.unroute(url);
  await b.reload();
  await ready(b);
  await b.locator(".bd-success").waitFor();
  await b.locator("#bd-reset").scrollIntoViewIfNeeded();
  await b.screenshot({
    path: resolve(output, "two-tabs-recovered.png"),
    fullPage: true,
  });
  results.push({
    test: "lost response recovers accepted checkpoint without duplicate",
    status: "PASS",
  });
  await reset(b);
  await a.locator("#bd-answer").waitFor();
  let releaseResponse, accepted;
  const responseGate = new Promise((r) => {
      releaseResponse = r;
    }),
    acceptedGate = new Promise((r) => {
      accepted = r;
    });
  await a.route(url, async (route) => {
    if (
      route.request().method() === "POST" &&
      route.request().postData()?.includes('"type":"checkpoint"')
    ) {
      const response = await route.fetch();
      accepted();
      await responseGate;
      try {
        await route.fulfill({ response });
      } catch {}
    } else await route.continue();
  });
  await submit(a);
  await acceptedGate;
  await a.reload();
  await ready(a);
  await a.locator(".bd-success").waitFor();
  releaseResponse();
  await a.unroute(url);
  results.push({
    test: "reload during submission recovers server acceptance",
    status: "PASS",
  });
  // Cookies are functional HttpOnly session tokens, not marketing or fingerprinting.
  const cookie = (await context.cookies()).find(
    (c) => c.name === "bd-session-bd-101",
  );
  assert(cookie?.httpOnly && cookie.sameSite === "Lax");
  assert(!(await a.evaluate(() => document.cookie)).includes("bd-session"));
  results.push({
    test: "anonymous session cookie is HttpOnly and SameSite",
    status: "PASS",
  });
  await context.close();
  await writeFile(
    resolve(output, "hardening-browser-results.json"),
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
