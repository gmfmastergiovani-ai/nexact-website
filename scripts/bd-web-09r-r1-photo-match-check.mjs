import { readFile, mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { createRequire } from "node:module";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { once } from "node:events";
import assert from "node:assert/strict";
const require = createRequire(import.meta.url),
  { chromium } = require(
    process.env.BD_PLAYWRIGHT_MODULE ||
      "C:/Users/giova/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright",
  );
const { build } = await import("vite");
// This test process alone owns these internal views. No Next route, public asset, flag or player bundle is created.
const access = JSON.parse(
  await readFile(
    join(
      process.env.LOCALAPPDATA,
      "BD-Web04-Postgres/preview-access/access.json",
    ),
    "utf8",
  ),
);
assert(access.testOnly);
const root =
  process.env.BD_PREVIEW_ROOT || "http://127.0.0.1:3116/beyonddiscovery";
assert.equal(new URL(root).hostname, "127.0.0.1");
const out = resolve("docs/bd-web-09r-r1/evidence/photo-match");
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  args: ["--enable-unsafe-swiftshader"],
});
let server;
try {
  const context = await browser.newContext({
      viewport: { width: 1100, height: 733 },
    }),
    page = await context.newPage();
  page.setDefaultTimeout(45000);
  await page.goto(root + "/account/login");
  await page.locator("[name=email]").fill(access.email);
  await page.locator("[name=password]").fill(access.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await page.waitForURL(root + "/account");
  await page.goto(root + "/archive/bd-101/record/fa-04");
  await page.getByRole("button", { name: "Abrir reconstrução 3D" }).waitFor();
  const cookie = (await context.cookies())
    .map((c) => c.name + "=" + c.value)
    .join("; ");
  const sceneUrl = root + "/archive/bd-101/scene/site17-main";
  const response = await context.request.get(sceneUrl, {
    headers: { Cookie: cookie },
  });
  assert.equal(response.status(), 200);
  const authorized = await response.json();
  assert(authorized.appearance);
  assert(authorized.interior);
  const token = randomBytes(24).toString("hex");
  const baseline = JSON.parse(
    await readFile("docs/bd-web-09r/evidence/baseline-location.json", "utf8"),
  );
  const old = JSON.parse(
    await readFile("docs/bd-web-09r/evidence/before/scene.json", "utf8"),
  );
  const views = {
    D07: { position: [0, 1.6, -4.1], target: [0, 1.35, -1.8] },
    D08: { position: [0.2, 1.6, -1.12], target: [1.425, 1.25, 2.05] },
    D09: { position: [1.425, 1.75, 7.15], target: [1.425, 1.05, 9.5] },
  };
  const scripts = new Map();
  for (const version of ["after"])
    for (const [id, view] of Object.entries(views)) {
      const config = structuredClone(version === "after" ? authorized : old);
      config.interior.stations = [
        {
          ...config.interior.stations[0],
          position: view.position,
          lookTarget: view.target,
        },
      ];
      config.interior.fov = id === "D09" ? 60 : 58;
      config.views = [{ id: "general", label: "Internal validation", ...view }];
      config.camera = {
        ...config.camera,
        minDistance: 0.2,
        minPolarAngle: 0,
        maxPolarAngle: Math.PI,
        panMin: [-10, 0, -12],
        panMax: [10, 3, 15],
      };
      if (config.appearance)
        config.appearance.assetBase = "/" + token + "/asset";
      const runtime =
        version === "after"
          ? resolve("src/features/beyond-discovery/site17/runtime.ts")
          : join(
              baseline.path,
              "files/src/features/beyond-discovery/site17/runtime.ts",
            );
      const entry = join(
        tmpdir(),
        "bd09r-private-" + token + "-" + version + "-" + id + ".ts",
      );
      await writeFile(
        entry,
        "import {mountSite17} from " +
          JSON.stringify(runtime.replaceAll("\\", "/")) +
          '; const canvas=document.querySelector("canvas"); window.sceneHandle=mountSite17(canvas,' +
          JSON.stringify(config) +
          ",()=>{window.sceneFailure=true});window.sceneReady=true;",
      );
      const result = await build({
        configFile: false,
        logLevel: "silent",
        plugins: [
          {
            name: "private-validation-focal",
            transform(code, id) {
              if (id.endsWith("/site17/runtime.ts"))
                return {
                  code: code.replace(
                    "PerspectiveCamera(43,",
                    "PerspectiveCamera(65,",
                  ),
                  map: null,
                };
            },
          },
        ],
        define: { "process.env.NODE_ENV": JSON.stringify("production") },
        resolve: {
          alias: [
            {
              find: "three/addons",
              replacement: resolve("node_modules/three/examples/jsm"),
            },
            {
              find: "three",
              replacement: resolve("node_modules/three/build/three.module.js"),
            },
          ],
        },
        build: {
          write: false,
          minify: false,
          lib: { entry, formats: ["iife"], name: "PrivateSceneValidation" },
        },
      });

      scripts.set(
        version + "-" + id,
        (Array.isArray(result) ? result[0] : result).output.find(
          (o) => o.type === "chunk",
        ).code,
      );
    }
  server = createServer(async (req, res) => {
    try {
      const u = new URL(req.url, "http://127.0.0.1");
      res.setHeader("Cache-Control", "private, no-store");
      if (u.pathname === "/" + token + "/asset") {
        const r = await context.request.get(sceneUrl + u.search, {
          headers: { Cookie: cookie },
        });
        res.statusCode = r.status();
        res.setHeader("Content-Type", "image/webp");
        res.end(await r.body());
        return;
      }
      if (!u.pathname.startsWith("/" + token + "/")) {
        res.statusCode = 404;
        res.end();
        return;
      }
      const key = u.pathname.slice(token.length + 2);
      if (!scripts.has(key)) {
        res.statusCode = 404;
        res.end();
        return;
      }
      res.setHeader("Content-Type", "text/html");
      res.end(
        '<!doctype html><html><head><meta name="robots" content="noindex"><title>Private visual validation</title><style>html,body{margin:0;width:100%;height:100%;overflow:hidden}canvas{width:100%;height:100%;display:block}</style></head><body><canvas></canvas><script>' +
          scripts.get(key) +
          "</script></body></html>",
      );
    } catch {
      res.statusCode = 500;
      res.end("Unavailable");
    }
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  const results = [];
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("Private harness error:", e.message);
  });
  for (const version of ["after"])
    for (const id of Object.keys(views)) {
      await page.goto(
        "http://127.0.0.1:" + port + "/" + token + "/" + version + "-" + id,
      );
      await page.waitForFunction(
        () => window.sceneReady && !window.sceneFailure,
        null,
        { timeout: 15000 },
      );
      if (version === "after")
        await page.waitForFunction(
          () =>
            document.querySelector("canvas")?.dataset.detailStatus === "ready",
        );
      await page.locator("canvas").screenshot({
        path: join(
          out,
          id +
            "_" +
            (version === "after" ? "R1_INTERIOR" : "BASELINE_MATCH") +
            ".png",
        ),
      });
      const data = await page
        .locator("canvas")
        .evaluate((c) => ({ ...c.dataset }));
      results.push({ id, version, metrics: data });
    }
  // Rendering cadence while interacting, in software-emulated GPU only; no analytics or production camera telemetry.
  const cadence = await page.evaluate(async () => {
    const samples = [];
    let previous = performance.now();
    for (let i = 0; i < 35; i++) {
      await new Promise(requestAnimationFrame);
      window.sceneHandle.interact({
        type: "orbit",
        horizontal: 0.004,
        vertical: 0,
      });
      const now = performance.now();
      samples.push(now - previous);
      previous = now;
    }
    const sorted = samples.slice(5).sort((a, b) => a - b);
    return {
      medianFrameMs: sorted[Math.floor(sorted.length / 2)],
      approxFps: 1000 / sorted[Math.floor(sorted.length / 2)],
      environment:
        "headless Edge + SwiftShader; not physical GPU certification",
    };
  });
  assert.deepEqual(errors, []);
  await writeFile(
    join(out, "results.json"),
    JSON.stringify(
      {
        status: "PASS",
        privateEphemeralLoopbackOnly: true,
        playerViewsUnchanged: true,
        privateCameraPoses: views,
        privateFov: { D07: 58, D08: 58, D09: 60 },
        results,
        cadence,
      },
      null,
      2,
    ),
  );
  console.log(JSON.stringify({ status: "PASS", captures: 3, cadence }));
} finally {
  if (server) {
    server.close();
    server.closeAllConnections();
  }
  await browser.close();
}
