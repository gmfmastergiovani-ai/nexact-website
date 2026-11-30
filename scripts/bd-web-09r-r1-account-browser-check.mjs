import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { loadAccountTools } from "./bd-web-07-runtime.mjs";
import { loadProgressTools } from "./bd-web-04-runtime.mjs";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.pathname, "/bd_web04_test");
process.env.BD_RUNTIME_ENV = "isolated-test";
delete process.env.BD_TEST_LEGACY_ENTITLEMENT;
const { AccountService, progressDatabase, emailProvider, randomToken } =
    loadAccountTools(),
  {
    DurableProgressAuthority,
    PersistentProgressRepository,
    expeditions,
    correct,
    hint,
    fromReceiptRow,
  } = loadProgressTools(),
  db = progressDatabase(),
  service = new AccountService(db, emailProvider());
const out = resolve("docs/bd-web-09r-r1/evidence/accounts"),
  mailDir = join(tmpdir(), "bd07-mail-" + randomUUID());
await mkdir(out, { recursive: true });
await mkdir(mailDir, { recursive: true });
const servers = new Map(),
  starts = [],
  results = [];
const base = (mode) => (mode === "host" ? "/beyonddiscovery" : ""),
  port = (mode) => (mode === "host" ? 3116 : 3117),
  origin = (mode) => "http://127.0.0.1:" + port(mode);
async function start(mode) {
  const p = spawn(
    process.execPath,
    [
      require.resolve("next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port(mode)),
    ],
    {
      cwd: join(tmpdir(), "bd-web09r-r1-" + mode),
      windowsHide: true,
      env: {
        ...process.env,
        NODE_ENV: "production",
        BD_PROGRESS_REPOSITORY: "postgres",
        BD_EMAIL_PROVIDER: "development-file",
        BD_EMAIL_OUTBOX_DIR: mailDir,
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  servers.set(mode, p);
  starts.push({ mode, pid: p.pid });
  let log = "";
  p.stdout.on("data", (b) => (log += b));
  p.stderr.on("data", (b) => (log += b));
  for (let i = 0; i < 90; i++) {
    if (p.exitCode !== null) throw Error(log.slice(-1000));
    try {
      if ((await fetch(origin(mode) + (base(mode) || "/"))).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw Error("server timeout");
}
async function stop(mode) {
  const p = servers.get(mode);
  if (p && p.exitCode === null) {
    const done = once(p, "exit");
    p.kill();
    await done;
  }
}
async function mail(email, purpose) {
  for (let i = 0; i < 40; i++) {
    const all = await readdir(mailDir);
    for (const f of all.reverse()) {
      const m = JSON.parse(await readFile(join(mailDir, f), "utf8"));
      if (m.to === email && m.purpose === purpose) return m;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw Error("isolated email missing");
}
const browser = await chromium.launch({ channel: "msedge", headless: true });
const errors = [];
let accountId;
const record = (test) => {
  results.push({ test, status: "PASS" });
  console.log(test + ": PASS");
};
try {
  await start("host");
  await start("standalone");
  const a = await browser.newContext({ viewport: { width: 390, height: 844 } }),
    p = await a.newPage();
  p.setDefaultTimeout(45000);
  p.on("pageerror", (e) => errors.push(e.message));
  const h = origin("host") + base("host"),
    s = origin("standalone"),
    shell = "/archive/bd-101";
  await p.goto(h + shell + "/checkpoint/01");
  await p
    .getByRole("heading", { name: "Sua expedição começa no mundo físico." })
    .waitFor();
  assert.equal(await p.locator("#bd-answer").count(), 0);
  assert.equal((await a.request.get(h + shell + "/media/fa-02")).status(), 404);
  await p.screenshot({
    path: join(out, "host-locked-mobile.png"),
    fullPage: true,
  });
  record("Unlicensed premium HTML and media denied");
  const email = randomToken().slice(0, 60) + "@example.test",
    password = "Minha frase pessoal segura 2026!";
  await p.goto(h + "/account/register");
  await p.locator("[name=email]").fill(email.toUpperCase());
  await p.locator("[name=password]").fill(password);
  await p.locator("[name=confirm]").fill(password);
  await p.getByRole("button", { name: "Criar conta", exact: true }).click();
  await p.getByRole("status").waitFor();
  const verification = await mail(email, "verify");
  assert(verification.url.startsWith(h + "/account/verify?"));
  await p.goto(verification.url);
  await p
    .getByRole("button", { name: "Confirmar meu e-mail", exact: true })
    .click();
  await p.waitForURL(h + "/account/login");
  async function login(page, root, pw = password) {
    await page.goto(root + "/account/login");
    await page.locator("[name=email]").fill(email);
    await page.locator("[name=password]").fill(pw);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.waitForURL(root + "/account");
    await page
      .getByRole("heading", { name: "Minhas expedições", exact: true })
      .waitFor();
  }
  await login(p, h);
  accountId = (
    await db.bdAccount.findUniqueOrThrow({ where: { normalizedEmail: email } })
  ).id;
  const cookie = (await a.cookies()).find(
    (c) => c.name === "bd-account-session",
  );
  assert(cookie?.httpOnly && cookie.secure && cookie.sameSite === "Lax");
  assert.equal(cookie.path, "/beyonddiscovery");
  assert.equal(cookie.domain, "127.0.0.1");
  record(
    "Registration, verification, login and host-only secure account cookie",
  );
  const generated = await service.batch(
    "BD-101",
    2,
    "BD07 browser isolated",
    true,
  );
  const anon = randomToken(),
    anonKey = "BD-101:" + anon,
    authority = new DurableProgressAuthority(
      new PersistentProgressRepository(db),
      process.env.BD_PROGRESS_SECRET,
      { correct, hint },
    );
  let state = (await authority.recover(anonKey, expeditions[0])).snapshot;
  state = (
    await authority.execute(anonKey, expeditions[0], {
      epoch: state.epoch,
      revision: state.revision,
      key: randomUUID(),
      command: { type: "checkpoint", id: "01", answer: "1.4" },
    })
  ).snapshot;
  await a.addCookies([
    {
      name: "bd-session-bd-101",
      value: anon,
      domain: "127.0.0.1",
      path: "/beyonddiscovery",
      httpOnly: true,
      secure: true,
      sameSite: "Lax",
    },
  ]);
  await p
    .getByRole("link", { name: "Ativar uma expedição", exact: true })
    .click();
  await p
    .locator("[name=code]")
    .fill(generated.codes[0].toLowerCase().replaceAll("-", " "));
  await p
    .getByRole("button", { name: "Ativar expedição", exact: true })
    .click();
  await p.waitForURL(h + "/account");
  await p.getByText("Já investigou neste navegador?", { exact: true }).click();
  await p
    .getByRole("button", {
      name: "Associar progresso deste navegador",
      exact: true,
    })
    .click();
  await p
    .getByRole("status")
    .filter({ hasText: "Progresso associado" })
    .waitFor();
  await p.getByRole("link", { name: "Abrir expedição", exact: true }).click();
  const ready = (page) =>
    page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
  const archive = async (page, n) => {
    await page.locator("[data-archive-ready=true]").waitFor();
    await page.waitForFunction(
      (count) =>
        document.querySelectorAll(".bd-archive-shelves [data-state=AVAILABLE]")
          .length === count,
      n,
    );
  };
  await ready(p);
  await archive(p, 4);
  const cache = async (page) => {
    const local = await page.evaluate(() =>
      JSON.parse(localStorage.getItem("beyond-discovery:experience:v3:BD-101")),
    );
    if (local) return local;
    const row = await db.bdExpeditionSession.findUniqueOrThrow({
      where: { accountId_expeditionId: { accountId, expeditionId: "BD-101" } },
    });
    return {
      receipts: (
        await db.bdProgressReceipt.findMany({
          where: { sessionId: row.id, epoch: row.currentEpoch },
          orderBy: { sequence: "asc" },
        })
      ).map(fromReceiptRow),
    };
  };
  assert.deepEqual((await cache(p)).receipts, state.receipts);
  record(
    "Activation and explicit anonymous claim preserve original receipt chain",
  );
  const ack = async (page, name) => {
    await page.getByRole("button", { name, exact: true }).click();
    await page
      .getByRole("button", { name: "Sim, concluir leitura", exact: true })
      .click();
    await page
      .getByRole("group", { name: "Confirmar leitura física", exact: true })
      .waitFor({ state: "hidden" });
  };
  await ack(p, "Concluir leitura do Envelope II");
  await archive(p, 6);
  const answer = async (page, root, id, value) => {
    await page.goto(root + shell + "/checkpoint/" + id);
    await ready(page);
    await page.locator("#bd-answer").fill(value);
    await page.getByRole("button", { name: "Validar descoberta" }).click();
    await page.locator(".bd-success").waitFor();
  };
  await answer(p, h, "02", "h3");
  await archive(p, 8);
  await answer(
    p,
    h,
    "03",
    "As referências independentes convergem para o mesmo ponto.",
  );
  await ack(p, "Confirmar leitura de D39");
  await ack(p, "Concluir expedição após D40");
  await archive(p, 11);
  const completed = await cache(p);
  record("Licensed full canonical progression through D40");
  const b = await browser.newContext({
      viewport: { width: 1440, height: 900 },
    }),
    q = await b.newPage();
  q.setDefaultTimeout(45000);
  q.on("pageerror", (e) => errors.push(e.message));
  await q.goto(s + shell);
  assert.equal(await q.locator("#bd-field").count(), 0);
  await login(q, s);
  assert(await q.getByRole("link", { name: "Abrir expedição" }).isVisible());
  const rootCookie = (await b.cookies()).find(
    (c) => c.name === "bd-account-session",
  );
  assert.equal(rootCookie.path, "/");
  assert.notEqual(rootCookie.value, cookie.value);
  await q.getByRole("link", { name: "Abrir expedição" }).click();
  await ready(q);
  await archive(q, 11);
  assert.deepEqual((await cache(q)).receipts, completed.receipts);
  record(
    "Fresh standalone login recovers licenses and progress without copying account cookies",
  );
  await stop("standalone");
  await start("standalone");
  await q.reload();
  await ready(q);
  await archive(q, 11);
  assert.deepEqual((await cache(q)).receipts, completed.receipts);
  record(
    "Authenticated standalone restart retains receipt chain and completion",
  );
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 768, height: 1024 },
    { width: 1440, height: 900 },
  ]) {
    await q.setViewportSize(viewport);
    await q.goto(s + "/account");
    await q.getByRole("heading", { name: "Minhas expedições" }).waitFor();
    assert(
      await q.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await q.screenshot({
      path: join(out, "standalone-library-" + viewport.width + ".png"),
      fullPage: true,
    });
    await q.goto(s + shell);
    await ready(q);
    await archive(q, 11);
    await q
      .getByRole("button", {
        name: "Abrir imagem: A mesa de investigação",
        exact: true,
      })
      .click();
    await q
      .getByRole("dialog")
      .locator("img")
      .evaluate((i) => i.decode());
    await q.keyboard.press("Escape");
    assert(
      await q.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
    await q.screenshot({
      path: join(out, "standalone-complete-" + viewport.width + ".png"),
      fullPage: true,
    });
  }
  record("Account library, licensed archive and media at three viewports");
  await q
    .getByRole("button", {
      name: "Reiniciar progresso da expedição",
      exact: true,
    })
    .click();
  await q
    .getByRole("button", { name: "Sim, apagar progresso", exact: true })
    .click();
  await q
    .getByText("Progresso da expedição reiniciado.", { exact: true })
    .waitFor();
  await archive(q, 3);
  await p.reload();
  await ready(p);
  await archive(p, 3);
  record("Reset reconciles account progress across host and standalone");
  await q.goto(s + "/account");
  await q.getByRole("button", { name: "Sair da conta", exact: true }).click();
  await q.waitForURL(s + "/account/login");
  assert.equal(await service.session(rootCookie.value), null);
  await q.goto(s + shell);
  await q
    .getByRole("heading", { name: "Sua expedição começa no mundo físico." })
    .waitFor();
  record("Logout revokes server session and denies premium content");
  await q.goto(s + "/account/forgot");
  await q.locator("[name=email]").fill(email);
  await q.getByRole("button", { name: "Enviar instruções" }).click();
  await q.getByRole("status").waitFor();
  const reset = await mail(email, "reset");
  assert(reset.url.startsWith(s + "/account/reset?"));
  await q.goto(reset.url);
  const newPassword = "Nova frase pessoal preserva a expedição!";
  await q.locator("[name=password]").fill(newPassword);
  await q.locator("[name=confirm]").fill(newPassword);
  await q.getByRole("button", { name: "Redefinir senha" }).click();
  await q.waitForURL(s + "/account/login");
  assert.equal(await service.session(cookie.value), null);
  await login(q, s, newPassword);
  await q.getByRole("link", { name: "Abrir expedição" }).click();
  await ready(q);
  await archive(q, 3);
  record(
    "Password reset uses isolated delivery, invalidates old sessions and preserves license/progress",
  );
  const stored = await q.evaluate(() => JSON.stringify({ ...localStorage }));
  for (const value of [
    password,
    newPassword,
    email,
    cookie.value,
    rootCookie.value,
    ...generated.codes,
  ])
    assert(!stored.includes(value));
  const license = await db.bdExpeditionLicense.findFirstOrThrow({
    where: { accountId },
  });
  await service.revokeLicense(license.id);
  await q.reload();
  await q
    .getByRole("heading", { name: "Sua expedição começa no mundo físico." })
    .waitFor();
  const cookieHeader = (await b.cookies())
    .map((c) => c.name + "=" + c.value)
    .join("; ");
  assert.equal(
    (
      await b.request.get(s + shell + "/media/fa-02", {
        headers: { Cookie: cookieHeader },
      })
    ).status(),
    404,
  );
  record(
    "License revocation removes content and media access; no secrets in localStorage",
  );
  assert.deepEqual(errors, []);
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      {
        status: "PASS",
        results,
        starts,
        consoleErrors: errors,
        cookieMigration:
          "No cookies copied; fresh authentication used. Ports themselves are not separate cookie domains.",
        emailProvider: "isolated development file; no email sent externally",
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await stop("host");
  await stop("standalone");
  await db.$disconnect();
}
