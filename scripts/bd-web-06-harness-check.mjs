import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile, mkdir, unlink } from "node:fs/promises";
import { resolve, join } from "node:path";
import { tmpdir } from "node:os";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(process.env.BD_PLAYWRIGHT_MODULE || "playwright");
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.pathname, "/bd_web04_test");
assert(
  !process.env.BD_DATABASE_URL ||
    process.env.BD_DATABASE_URL === process.env.DATABASE_URL,
);
const mode = process.argv[2] || "standalone",
  mount = mode === "host" ? "/beyonddiscovery" : "",
  port = mode === "host" ? 3114 : 3115,
  origin = "http://127.0.0.1:" + port;
const cwd = join(tmpdir(), "bd-web06-" + mode),
  output = resolve("docs/bd-web-06/evidence/" + mode);
await mkdir(output, { recursive: true });
let child;
const starts = [];
async function start() {
  child = spawn(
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
      cwd,
      windowsHide: true,
      env: {
        ...process.env,
        NODE_ENV: "production",
        BD_PROGRESS_REPOSITORY: "postgres",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  starts.push(child.pid);
  let log = "";
  child.stdout.on("data", (b) => (log += b));
  child.stderr.on("data", (b) => (log += b));
  for (let i = 0; i < 90; i++) {
    if (child.exitCode !== null) throw Error(log.slice(-1500));
    try {
      if ((await fetch(origin + (mount || "/"))).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw Error("Readiness timeout");
}
async function stop() {
  if (child && child.exitCode === null) {
    const done = once(child, "exit");
    child.kill();
    await done;
  }
}
const browser = await chromium.launch({ channel: "msedge", headless: true });
try {
  await start();
  const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
    }),
    page = await context.newPage();
  page.setDefaultTimeout(45000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(origin + (mount || "/"));
  await page
    .getByRole("navigation", { name: "Beyond Discovery", exact: true })
    .waitFor();
  assert.equal(await page.locator(".bd-root").count(), 1);
  assert.equal(await page.locator("main").count(), 1);
  assert(!(await page.locator("body").innerText()).includes("NexactCAD"));
  await page.screenshot({
    path: join(output, "initial-gut-check.png"),
    fullPage: true,
  });
  assert.equal(
    new URL(
      await page.locator('meta[property="og:url"]').getAttribute("content"),
    ).href,
    origin + (mount || "/"),
  );
  const hrefs = await page
    .locator(".bd-root a[href]")
    .evaluateAll((xs) => xs.map((x) => x.getAttribute("href")));
  assert(
    hrefs.every(
      (h) => h.startsWith("#") || h.startsWith(mount + "/") || h === mount,
    ),
  );
  const shell = mount + "/archive/bd-101",
    cp = shell + "/checkpoint/01";
  await page.goto(origin + cp);
  await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
  await page.locator("#bd-answer").fill("1.4");
  await page.getByRole("button", { name: "Validar descoberta" }).click();
  await page.locator(".bd-success").waitFor();
  const cookie = (await context.cookies()).find(
    (c) => c.name === "bd-session-bd-101",
  );
  assert(cookie);
  assert.equal(cookie.path, mount || "/");
  assert(cookie.httpOnly && cookie.secure && cookie.sameSite === "Lax");
  assert.equal(cookie.domain, "127.0.0.1");
  const cache = () =>
    page.evaluate(() =>
      JSON.parse(localStorage.getItem("beyond-discovery:experience:v3:BD-101")),
    );
  const before = await cache();
  assert(before.receipts.length > 0);
  const serialized = JSON.stringify(before.receipts);
  assert(
    !/hostname|origin|basePath|nexact|localhost|127\.0\.0\.1/i.test(serialized),
  );
  const keys = [
    "receiptId",
    "sessionId",
    "expeditionId",
    "epoch",
    "progressVersion",
    "sequence",
    "issuedAt",
    "previousReceiptHash",
    "payloadDigest",
    "event",
    "signatureVersion",
    "signature",
  ];
  for (const receipt of before.receipts)
    assert.deepEqual(Object.keys(receipt), keys);
  await stop();
  await start();
  await page.reload();
  await page.locator(".bd-workspace[data-authority-ready=true]").waitFor();
  await page.locator(".bd-success").waitFor();
  assert.deepEqual((await cache()).receipts, before.receipts);
  assert.notEqual(starts[0], starts[1]);
  assert.deepEqual(errors, []);
  await context.close();
  console.log(
    mode + ": initial browser, cookie, receipt and process restart PASS",
  );
  // Reuse every BD05 browser assertion at the selected mount; only the harness homepage assertion changes.
  let script = await readFile("scripts/bd-web-05-browser-check.mjs", "utf8");
  script = script
    .replace(
      'resolve("docs/bd-web-05/evidence")',
      `resolve(${JSON.stringify(output)})`,
    )
    .replaceAll("/beyonddiscovery", mount);
  const a = script.indexOf('  await page.goto(origin + "/");'),
    b = script.indexOf("  await context.close();", a);
  assert(a > 0 && b > a);
  script =
    script.slice(0, a) +
    `  await page.goto(origin + ${JSON.stringify(mount || "/")});\n  await page.getByRole('navigation',{name:'Beyond Discovery',exact:true}).waitFor();\n  assert.equal(await page.locator('main').count(),1);\n  assert(!(await page.locator('body').innerText()).includes('NexactCAD'));\n  results.push({test:'Independent product shell',status:'PASS'});\n` +
    script.slice(b);
  const fixture = resolve("scripts/.bd-web-06-" + mode + "-browser.mjs");
  await writeFile(fixture, script);
  const runner = spawn(process.execPath, [fixture], {
    cwd: process.cwd(),
    windowsHide: true,
    env: { ...process.env, BD_BASE_URL: origin },
    stdio: "inherit",
  });
  const [code] = await once(runner, "exit");
  await unlink(fixture);
  assert.equal(code, 0, "Full BD05 flow failed");
  await writeFile(
    join(output, "portability-results.json"),
    JSON.stringify(
      {
        status: "PASS",
        mode,
        origin,
        basePath: mount || "/",
        starts,
        tests: [
          "independent shell",
          "metadata origin",
          "route links",
          "host-only secure cookie path",
          "receipt v1 fields unchanged and domain free",
          "actual process restart preserves receipts",
          "full BD05 browser flow at three viewports",
        ],
        note: "Ports are not separate cookie domains; contexts isolated. No cross-domain cookie migration is claimed.",
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
  await stop();
}
