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
const out = resolve("docs/bd-web-09r-r2/evidence/performance-capture");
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
    "CLOSEUP-D07-WALL": {
      position: [0.55, 1.6, -4.8],
      target: [-0.72, 1.3, -5.0],
    },
    "CLOSEUP-D08-WALL": {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    },
    "CLOSEUP-D09-WALL": {
      position: [1.425, 1.65, 9.55],
      target: [1.425, 1.35, 10.92],
    },
    "CLOSEUP-SARCOPHAGUS": {
      position: [1.425, 1.6, 7.08],
      target: [1.425, 0.6, 8.5],
    },
    "CLOSEUP-WALL-FLOOR": { position: [1.9, 1.4, 0.2], target: [2.09, 0.1, 1] },
    "CLOSEUP-WALL-CEILING": {
      position: [1.3, 1.5, 0],
      target: [2.09, 2.48, 0.7],
    },
    "A-BASE-MATERIAL": {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    },
    "B-BASE-MACRO": { position: [-0.6, 1.6, -0.15], target: [-2.09, 1.25, 0] },
    "C-PHOTO-DETAIL-OFF": {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    },
    "D-FINAL-COMPOSITE": {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    },
    "RELIEF-LIGHT-TEST": {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    },
    "LOW-CLOSEUP": { position: [-0.6, 1.6, -0.15], target: [-2.09, 1.25, 0] },
    "HIGH-CLOSEUP": { position: [-0.6, 1.6, -0.15], target: [-2.09, 1.25, 0] },
  };
  for (const kind of [
    "ALBEDO",
    "NORMAL",
    "ROUGHNESS",
    "AO",
    "MASK",
    "SURFACE-GEOMETRY",
  ])
    views["FAIL-" + kind] = {
      position: [-0.6, 1.6, -0.15],
      target: [-2.09, 1.25, 0],
    };
  if (process.env.BD_DIAG_ONLY)
    for (const key of Object.keys(views)) if (key !== "D08") delete views[key];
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
      const captureId = id;
      const result = await build({
        configFile: false,
        logLevel: "silent",
        plugins: [
          {
            name: "private-validation-focal",
            transform(code, file) {
              let transformed = code;
              if (file.endsWith("/site17/runtime.ts"))
                transformed = transformed.replace(
                  "const visual = buildVisual",
                  "window.r2Scene=scene; const visual = buildVisual",
                );
              if (file.endsWith("/site17/archaeological-surfaces.ts")) {
                if (captureId === "FAIL-ALBEDO")
                  transformed = transformed.replace("photo ? 0.12 : 0", "0");
                if (captureId === "FAIL-NORMAL")
                  transformed = transformed.replace(
                    "m.bumpScale = 0.028",
                    "m.bumpScale = 0",
                  );
                if (captureId === "FAIL-ROUGHNESS")
                  transformed = transformed.replace(
                    "roughnessFactor=clamp(roughnessFactor+stoneNoise(vStoneWorld*9.0)*.04,.84,1.0);",
                    "roughnessFactor=.93;",
                  );
                if (captureId === "FAIL-AO")
                  transformed = transformed.replace(
                    "float groundContact=.12*exp(-max(0.0,vStoneWorld.y)*9.0);",
                    "float groundContact=0.0;",
                  );
                if (captureId === "FAIL-MASK")
                  transformed = transformed.replace(
                    "const data = loaded[i];",
                    "const data = i===0 ? null : loaded[i];",
                  );
                if (captureId === "FAIL-SURFACE-GEOMETRY")
                  transformed = transformed.replace(
                    "return wornSolid(v.size, v.position, v.coffin);",
                    'throw Error("injected-surface-failure");',
                  );
              }
              if (file.endsWith("/site17/archaeological-surfaces.ts")) {
                if (process.env.BD_DIAG_ONLY)
                  transformed = transformed.replace(
                    "root.add(body);",
                    "root.add(body);window.r2Root=root;",
                  );
                if (
                  [
                    "A-BASE-MATERIAL",
                    "B-BASE-MACRO",
                    "C-PHOTO-DETAIL-OFF",
                  ].includes(captureId)
                )
                  transformed = transformed.replace("photo ? 0.12 : 0", "0");
                if (["A-BASE-MATERIAL", "B-BASE-MACRO"].includes(captureId))
                  transformed = transformed
                    .replace("data?.pixels", "undefined")
                    .replace("m.bumpScale = 0.028", "m.bumpScale = 0");
                if (captureId === "A-BASE-MATERIAL")
                  transformed = transformed.replace(
                    "wornSolid(v.size, v.position, v.coffin)",
                    "plainSolid(v.size, v.position)",
                  );
              }
              if (
                file.endsWith("/site17/visual-runtime.ts") &&
                captureId === "RELIEF-LIGHT-TEST"
              )
                transformed = transformed.replace(
                  "position[0] - 0.32",
                  "position[0] + 0.65",
                );
              if (
                file.endsWith("/site17/fidelity.ts") &&
                captureId === "LOW-CLOSEUP"
              )
                transformed = transformed.replace(
                  'return width < 768 ? "LOW" : "STANDARD"',
                  'return "LOW"',
                );
              return { code: transformed, map: null };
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
      if (u.pathname === "/favicon.ico") {
        res.statusCode = 204;
        res.end();
        return;
      }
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
  page.on("console", (m) => {
    if (m.type() === "error") console.log("CONSOLE", m.text());
  });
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
      if (id === "LOW-CLOSEUP" || id === "HIGH-CLOSEUP") {
        await page.evaluate(
          (q) => window.sceneHandle.setQuality(q),
          id.startsWith("LOW") ? "LOW" : "HIGH",
        );
        await page.waitForFunction(
          () =>
            document.querySelector("canvas")?.dataset.detailStatus === "ready",
        );
      }
      if (process.env.BD_DIAG_ONLY)
        console.log(
          "DIAG",
          JSON.stringify(
            await page.evaluate(() =>
              window.r2Root.children.map((m) => ({
                name: m.name,
                p: m.position.toArray(),
                min:
                  (m.geometry.computeBoundingBox(),
                  m.geometry.boundingBox.min.toArray()),
                max: m.geometry.boundingBox.max.toArray(),
                bump: !!m.material.bumpMap,
                norm: !!m.material.normalMap,
                visible: m.visible,
              })),
            ),
          ),
        );
      await page.locator("canvas").screenshot({
        path: join(
          out,
          id +
            "_" +
            (version === "after" ? "R2_SURFACE" : "BASELINE_MATCH") +
            ".png",
        ),
      });
      const data = await page
        .locator("canvas")
        .evaluate((c) => ({ ...c.dataset }));
      results.push({ id, version, metrics: data });
    }
  const profileMeasurements = [];
  for (const quality of ["LOW", "STANDARD", "HIGH"]) {
    const start = Date.now();
    await page.evaluate((q) => window.sceneHandle.setQuality(q), quality);
    await page.waitForFunction(
      () => document.querySelector("canvas")?.dataset.detailStatus === "ready",
    );
    const measured = await page.evaluate(() => {
      const mats = new Set(),
        tex = new Set();
      let geometries = 0;
      window.r2Scene.traverseVisible((o) => {
        if (!o.isMesh) return;
        geometries++;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
          mats.add(m);
          for (const k of [
            "map",
            "normalMap",
            "roughnessMap",
            "bumpMap",
            "aoMap",
          ])
            if (m[k]) tex.add(m[k]);
        }
      });
      let decoded = 0;
      for (const t of tex)
        decoded += (t.image?.width || 0) * (t.image?.height || 0) * 4;
      return {
        ...document.querySelector("canvas").dataset,
        activeMaterialCount: mats.size,
        activeTextureCount: tex.size,
        activeMeshCount: geometries,
        decodedTextureBytes: decoded,
        gpuTextureMipEstimate: (decoded * 4) / 3,
      };
    });
    profileMeasurements.push({
      quality,
      finalReadyMs: Date.now() - start,
      ...measured,
    });
  }
  await writeFile(
    join(out, "profiles.json"),
    JSON.stringify(
      {
        scenePayloadBytes: Buffer.byteLength(JSON.stringify(authorized)),
        profiles: profileMeasurements,
      },
      null,
      2,
    ),
  );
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
  const finalAuthority = await (
    await context.request.get(sceneUrl, { headers: { Cookie: cookie } })
  ).json();
  assert.equal(finalAuthority.epoch, authorized.epoch);
  assert.equal(finalAuthority.revision, authorized.revision);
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
  console.log(
    JSON.stringify({
      status: "PASS",
      captures: Object.keys(views).length,
      cadence,
    }),
  );
} finally {
  if (server) {
    server.close();
    server.closeAllConnections();
  }
  await browser.close();
}
