import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { loadProgressTools } from "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const { PrismaClient } = require("@prisma/client"),
  { PrismaPg } = require("@prisma/adapter-pg");
const {
  progressDatabase,
  auditProgress,
  DurableProgressAuthority,
  PersistentProgressRepository,
  expeditions,
  correct,
  hint,
} = loadProgressTools();
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.pathname, "/bd_web04_test");
assert(process.env.BD_PROGRESS_SECRET?.length >= 32);
const db = progressDatabase(),
  output = resolve("docs/bd-web-05/evidence");
await mkdir(output, { recursive: true });
const ports = [3111, 3112],
  processes = new Map(),
  starts = [],
  results = [];
const originalPush = results.push.bind(results);
results.push = (value) => {
  console.log(value.test + ": " + value.status);
  return originalPush(value);
};
const origin = (p) => "http://127.0.0.1:" + p,
  shell = "/beyonddiscovery/archive/bd-101",
  cp = (id) => shell + "/checkpoint/" + id;
const cacheKey = "beyond-discovery:experience:v3:BD-101";
async function stop(port) {
  const child = processes.get(port);
  if (!child) return;
  if (child.exitCode === null) {
    const ended = once(child, "exit");
    child.kill();
    await ended;
  }
  processes.delete(port);
}
async function start(port, overrides = {}) {
  const child = spawn(
    process.execPath,
    [
      require.resolve("next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      cwd: process.cwd(),
      windowsHide: true,
      env: {
        ...process.env,
        NODE_ENV: "production",
        BD_PROGRESS_REPOSITORY: "postgres",
        ...overrides,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  processes.set(port, child);
  starts.push({ port, pid: child.pid });
  let log = "";
  child.stdout.on("data", (b) => {
    log += b;
  });
  child.stderr.on("data", (b) => {
    log += b;
  });
  for (let i = 0; i < 90; i++) {
    if (child.exitCode !== null)
      throw new Error("Local server exited: " + log.slice(-700));
    try {
      const r = await fetch(origin(port) + "/beyonddiscovery", {
        signal: AbortSignal.timeout(1500),
      });
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("Local server readiness timeout");
}
const browser = await chromium.launch({ channel: "msedge", headless: true });
let restore;
try {
  await start(ports[0]);
  await start(ports[1]);
  const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    }),
    page = await context.newPage();
  page.setDefaultTimeout(30000);
  const ready = () =>
    page.locator('.bd-workspace[data-authority-ready="true"]').waitFor();
  const open = async (path) => {
    await page.goto(origin(3111) + path);
    await ready();
  };
  const cache = () =>
    page.evaluate((k) => JSON.parse(localStorage.getItem(k)), cacheKey);
  const submit = async (answer) => {
    await page.locator("#bd-answer").fill(answer);
    await page.getByRole("button", { name: "Validar descoberta" }).click();
    await page.locator(".bd-success").waitFor();
  };
  const acknowledge = async (name) => {
    await page.getByRole("button", { name, exact: true }).click();
    await page
      .getByRole("button", { name: "Sim, concluir leitura", exact: true })
      .click();
    await page
      .getByRole("group", { name: "Confirmar leitura física", exact: true })
      .waitFor({ state: "hidden" });
  };
  const headersFor = (captured, port) => {
    const h = { ...captured.headers, origin: origin(port) };
    delete h.host;
    delete h["content-length"];
    // Preserve the browser-observed cookie: APIRequestContext does not share Chromium's Secure-cookie loopback exception.
    return h;
  };
  const send = (captured, port, data = captured.data) =>
    context.request.post(origin(port) + new URL(captured.url).pathname, {
      headers: headersFor(captured, port),
      data,
    });
  const capture = async (req) => ({
    url: req.url(),
    headers: await req.allHeaders(),
    data: req.postData(),
  });
  async function restart(label) {
    await page.locator('[data-archive-ready="true"]').waitFor();
    const beforeRecords = await page.locator(".bd-archive-shelves").innerText();
    const before = await cache(),
      cookies = await context.cookies(),
      url = page.url(),
      pid = processes.get(3111).pid;
    await stop(3111);
    await start(3111);
    assert.notEqual(processes.get(3111).pid, pid);
    await page.goto(url);
    await ready();
    const after = await cache();
    await page.locator('[data-archive-ready="true"]').waitFor();
    assert.equal(
      await page.locator(".bd-archive-shelves").innerText(),
      beforeRecords,
      "archive changed across restart",
    );
    assert.equal(after.epoch, before.epoch);
    assert.deepEqual(after.receipts, before.receipts);
    assert.equal(
      (await context.cookies()).find((c) => c.name === "bd-session-bd-101")
        .value,
      cookies.find((c) => c.name === "bd-session-bd-101").value,
    );
    results.push({
      test: label,
      status: "PASS",
      receipts: after.receipts.length,
      oldPid: pid,
      newPid: processes.get(3111).pid,
    });
  }
  await open(cp("01"));
  let template, originalCheckpoint;
  // Two independent Next instances receive an identical hint request.
  await page.route("**/beyonddiscovery/**", async (route) => {
    const req = route.request();
    if (req.method() === "POST" && req.postData()?.includes('"type":"hint"')) {
      template = await capture(req);
      const [a, b] = await Promise.all([route.fetch(), send(template, 3112)]);
      assert.equal(a.status(), 200);
      assert.equal(b.status(), 200);
      assert((await b.text()).includes('"status":"ok"'));
      await route.fulfill({ response: a });
    } else await route.continue();
  });
  await page
    .getByRole("button", { name: "Preciso de uma pista", exact: true })
    .click();
  await page.waitForFunction(
    () => document.querySelectorAll(".bd-hints li").length === 1,
  );
  assert.equal((await cache()).receipts.length, 1);
  await page.unroute("**/beyonddiscovery/**");
  results.push({ test: "Hint A/B duplicate", status: "PASS" });
  // Commit is received only by the harness, then A is killed before delivery to the browser.
  await page.route("**/beyonddiscovery/**", async (route) => {
    const req = route.request();
    if (
      req.method() === "POST" &&
      req.postData()?.includes('"type":"checkpoint"')
    ) {
      originalCheckpoint = await capture(req);
      const response = await route.fetch();
      assert.equal(response.status(), 200);
      const pid = processes.get(3111).pid;
      await stop(3111);
      await start(3111);
      const replay = await send(originalCheckpoint, 3112);
      assert.equal(replay.status(), 200);
      assert((await replay.text()).includes('"status":"ok"'));
      await route.fulfill({ response: replay });
      results.push({
        test: "CP01 committed; process killed before client response; identical request replayed on B",
        status: "PASS",
        oldPid: pid,
        newPid: processes.get(3111).pid,
      });
    } else await route.continue();
  });
  await submit("1.4");
  await page.unroute("**/beyonddiscovery/**");
  assert.equal(
    (await cache()).receipts.filter(
      (r) => r.event.type === "CHECKPOINT_ACCEPTED",
    ).length,
    1,
  );
  await restart("Recovery CP01 + hint");
  await open(shell);
  await page.route("**/beyonddiscovery/**", async (route) => {
    const req = route.request();
    if (
      req.method() === "POST" &&
      req.postData()?.includes('"type":"milestone"')
    ) {
      const captured = await capture(req);
      const [a, b] = await Promise.all([route.fetch(), send(captured, 3112)]);
      assert.equal(a.status(), 200);
      assert.equal(b.status(), 200);
      assert((await b.text()).includes('"status":"ok"'));
      await route.fulfill({ response: a });
    } else await route.continue();
  });
  await acknowledge("Concluir leitura do Envelope II");
  await page.unroute("**/beyonddiscovery/**");
  await restart("Recovery Envelope II milestone, concurrent A/B duplicate");
  await open(cp("02"));
  await submit("h3");
  await restart("Recovery CP02");
  await open(cp("03"));
  await submit("As referências independentes convergem para o mesmo ponto.");
  await acknowledge("Confirmar leitura de D39");
  await acknowledge("Concluir expedição após D40");
  await page
    .getByText(
      "Expedição concluída. O encerramento documental termina em D40.",
      { exact: true },
    )
    .waitFor();
  await restart("Recovery completion, D39 and D40");
  assert.equal(
    await page.locator(".bd-stages [data-state=COMPLETED]").count(),
    5,
  );
  await page.screenshot({
    path: resolve(output, "restart-completion.png"),
    fullPage: true,
  });
  const cookies = await context.cookies(),
    token = cookies.find((c) => c.name === "bd-session-bd-101").value;
  const sessionKey = "BD-101:" + token;
  const a = new DurableProgressAuthority(
    new PersistentProgressRepository(db),
    process.env.BD_PROGRESS_SECRET,
    { correct, hint },
  );
  const full = (await a.recover(sessionKey, expeditions[0])).snapshot;
  // Logical backup of all four related tables from a consistent read-only snapshot.
  const backup = await db.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
      await tx.$executeRawUnsafe("SET LOCAL TIME ZONE 'UTC'");
      return {
        sessions: await tx.bdExpeditionSession.findMany(),
        epochs: await tx.bdProgressEpoch.findMany(),
        receipts: await tx.bdProgressReceipt.findMany(),
        operations: await tx.bdIdempotencyRecord.findMany(),
      };
    },
    { isolationLevel: "RepeatableRead", timeout: 30000 },
  );
  const privateBackup = resolve(
    tmpdir(),
    "bd-web-04-logical-backup-" + randomUUID() + ".json",
  );
  await writeFile(privateBackup, JSON.stringify(backup), { mode: 0o600 });
  const restoreUrl = new URL(u);
  restoreUrl.pathname = "/bd_web04_restore";
  restore = new PrismaClient({
    adapter: new PrismaPg({
      connectionString: restoreUrl.href,
      options: "-c timezone=UTC",
      max: 2,
    }),
    log: [],
  });
  assert.equal(
    await restore.bdExpeditionSession.count(),
    0,
    "Restore target must be empty",
  );
  const restoredData = JSON.parse(await readFile(privateBackup, "utf8"));
  await restore.$transaction(
    async (tx) => {
      await tx.bdExpeditionSession.createMany({ data: restoredData.sessions });
      await tx.bdProgressEpoch.createMany({ data: restoredData.epochs });
      await tx.bdProgressReceipt.createMany({ data: restoredData.receipts });
      await tx.bdIdempotencyRecord.createMany({
        data: restoredData.operations,
      });
    },
    { timeout: 30000 },
  );
  const restoredAuthority = new DurableProgressAuthority(
    new PersistentProgressRepository(restore),
    process.env.BD_PROGRESS_SECRET,
    { correct, hint },
  );
  assert.deepEqual(
    (await restoredAuthority.recover(sessionKey, expeditions[0])).snapshot,
    full,
  );
  assert.equal(
    (await auditProgress(restore, process.env.BD_PROGRESS_SECRET)).ok,
    true,
  );
  results.push({
    test: "Logical backup to clean isolated database, restore and full recovery",
    status: "PASS",
    sessions: backup.sessions.length,
  });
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
  await restart("Recovery after reset");
  assert.equal((await send(originalCheckpoint, 3112)).status(), 200);
  await page.reload();
  await ready();
  assert.equal(
    (await cache()).receipts.filter(
      (r) => r.event.type === "CHECKPOINT_ACCEPTED",
    ).length,
    0,
  );
  results.push({
    test: "Old epoch HTTP replay after reset and restart",
    status: "PASS",
  });
  // Use the captured action transport with fresh, server-derived epoch/revision.
  const state = async () =>
    (await a.recover(sessionKey, expeditions[0])).snapshot;
  const commandRequest = async (command) => {
    const s = await state();
    const args = JSON.parse(template.data);
    assert.equal(args[0], "BD-101");
    args[1] = {
      epoch: s.epoch,
      revision: s.revision,
      key: randomUUID(),
      command,
    };
    return JSON.stringify(args);
  };
  const cpRequest = await commandRequest({
    type: "checkpoint",
    id: "01",
    answer: "1.4",
  });
  const resetRequest = await commandRequest({ type: "reset", confirmed: true });
  await Promise.all([
    send(template, 3111, cpRequest),
    send(template, 3112, resetRequest),
  ]);
  assert.deepEqual((await state()).progress.completed, []);
  results.push({
    test: "Reset versus CP01 on independent HTTP instances",
    status: "PASS",
  });

  const duplicateCheckpoint = await commandRequest({
    type: "checkpoint",
    id: "01",
    answer: "1.4",
  });
  const duplicates = await Promise.all([
    send(template, 3111, duplicateCheckpoint),
    send(template, 3112, duplicateCheckpoint),
  ]);
  for (const response of duplicates)
    assert((await response.text()).includes('"status":"ok"'));
  assert.equal(
    (await state()).receipts.filter(
      (r) => r.event.type === "CHECKPOINT_ACCEPTED",
    ).length,
    1,
  );
  results.push({
    test: "Concurrent identical CP01 HTTP requests on A/B",
    status: "PASS",
  });
  await send(
    template,
    3111,
    await commandRequest({ type: "reset", confirmed: true }),
  );
  assert.deepEqual((await state()).progress.completed, []);

  // Check shared rate budget using alternating HTTP ports and replacing A.
  const remaining = 8;
  for (let i = 0; i < remaining; i++)
    await send(
      template,
      ports[i % 2],
      await commandRequest({ type: "checkpoint", id: "01", answer: "wrong" }),
    );
  await stop(3111);
  await start(3111);
  const limited = await send(
    template,
    3111,
    await commandRequest({ type: "checkpoint", id: "01", answer: "1.4" }),
  );
  assert((await limited.text()).includes('"rate_limited"'));
  assert.deepEqual((await state()).progress.completed, []);
  results.push({
    test: "Rate limit shared across HTTP A/B and restart",
    status: "PASS",
  });
  const audit = await auditProgress(db, process.env.BD_PROGRESS_SECRET);
  assert.equal(audit.ok, true);
  await writeFile(
    resolve(output, "restart-recovery-results.json"),
    JSON.stringify(
      {
        date: new Date().toISOString(),
        database: "bd_web04_test",
        schema: "public",
        starts,
        results,
        audit,
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({ results, processStarts: starts.length, audit }, null, 2),
  );
  await context.close();
} catch (error) {
  const failedPage = browser.contexts()[0]?.pages()[0];
  if (failedPage)
    await failedPage
      .screenshot({
        path: resolve(output, "restart-failure.png"),
        fullPage: true,
      })
      .catch(() => {});
  throw error;
} finally {
  await browser.close();
  for (const port of ports) await stop(port);
  await db.$disconnect();
  await restore?.$disconnect();
}
