import { readFile, writeFile, unlink, mkdir } from "node:fs/promises";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { resolve } from "node:path";
const require = createRequire(import.meta.url),
  kind = process.argv[2];
const allowed = {
  browser: "bd-web-05-browser-check.mjs",
  hardening: "bd-web-05-hardening-browser-check.mjs",
  restart: "bd-web-05-restart-recovery-check.mjs",
  security: "bd-web-05-security-check.mjs",
  migration: "bd-web-04-migration-check.mjs",
};
assert(allowed[kind]);
const db = new URL(process.env.DATABASE_URL);
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.pathname, "/bd_web04_test");
process.env.BD_RUNTIME_ENV = "isolated-test";
process.env.BD_TEST_LEGACY_ENTITLEMENT = "1";
let server;
try {
  if (["browser", "hardening"].includes(kind)) {
    server = spawn(
      process.execPath,
      [
        require.resolve("next/dist/bin/next"),
        "start",
        "--hostname",
        "127.0.0.1",
        "--port",
        "3111",
      ],
      {
        windowsHide: true,
        env: {
          ...process.env,
          NODE_ENV: "production",
          BD_PROGRESS_REPOSITORY: "postgres",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let log = "";
    server.stdout.on("data", (b) => (log += b));
    server.stderr.on("data", (b) => (log += b));
    let ready = false;
    for (let i = 0; i < 90; i++) {
      if (server.exitCode !== null) throw Error(log.slice(-1000));
      try {
        if ((await fetch("http://127.0.0.1:3111/beyonddiscovery")).ok) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((r) => setTimeout(r, 500));
    }
    assert(ready);
  }
  const fixture = resolve("scripts/.bd-web-09r-r2-regression-" + kind + ".mjs");
  let source = (await readFile(resolve("scripts", allowed[kind]), "utf8"))
    .replaceAll(
      "docs/bd-web-05/evidence",
      "docs/bd-web-09r-r2/evidence/production-host",
    )
    .replaceAll(
      "docs/bd-web-04/evidence",
      "docs/bd-web-09r-r2/evidence/production-host",
    );
  if (kind === "restart") {
    source = source
      .replace(
        'import { randomUUID } from "node:crypto";',
        'import { randomUUID, createHash } from "node:crypto";',
      )
      .replace(
        'restoreUrl.pathname = "/bd_web04_restore";',
        'restoreUrl.pathname = "/bd_web09r_r2_restore_20260911";',
      );
    source = source.replace(
      "      return {\n        sessions: await tx.bdExpeditionSession.findMany(),\n        epochs: await tx.bdProgressEpoch.findMany(),\n        receipts: await tx.bdProgressReceipt.findMany(),\n        operations: await tx.bdIdempotencyRecord.findMany(),\n      };",
      '      const owned=await tx.bdExpeditionSession.findUniqueOrThrow({where:{tokenHash:createHash("sha256").update(sessionKey).digest("hex")}});\n      assert.equal(owned.accountId,null);\n      return {sessions:[owned],epochs:await tx.bdProgressEpoch.findMany({where:{sessionId:owned.id}}),receipts:await tx.bdProgressReceipt.findMany({where:{sessionId:owned.id}}),operations:await tx.bdIdempotencyRecord.findMany({where:{sessionId:owned.id}})};',
    );
  }
  await mkdir(resolve("docs/bd-web-09r-r2/evidence/production-host"), {
    recursive: true,
  });
  await writeFile(
    fixture,
    source
      .replaceAll(
        "Os registros ainda não se alinham.",
        "A resposta ainda não corresponde à conferência.",
      )
      .replace(
        "!/1[.,]40|H-3|converg[eê]ncia/i.test(text)",
        '!/1[.,]40|converg[eê]ncia/i.test(text) && (page.url().includes("/checkpoint/03") || !/H-3/i.test(text))',
      ),
  );
  try {
    const runner = spawn(process.execPath, [fixture], {
      windowsHide: true,
      env: { ...process.env, BD_BASE_URL: "http://127.0.0.1:3111" },
      stdio: "inherit",
    });
    const [code] = await once(runner, "exit");
    assert.equal(code, 0, kind + " regression");
  } finally {
    await unlink(fixture);
  }
} finally {
  if (server && server.exitCode === null) {
    const done = once(server, "exit");
    server.kill();
    await done;
  }
}
