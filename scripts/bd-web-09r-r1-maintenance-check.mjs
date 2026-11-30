import { spawn } from "node:child_process";
import { once } from "node:events";
import { writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { loadPlaytestTools } from "./bd-web-09r-r1-runtime.mjs";
const u = new URL(process.env.DATABASE_URL);
assert.equal(u.hostname, "127.0.0.1");
assert.equal(u.port, "55432");
assert.equal(u.pathname, "/bd_web04_test");
process.env.BD_RUNTIME_ENV = "isolated-test";
process.env.BD_PLAYTEST_MODE = "on";
const { progressDatabase, reportPlaytests } = loadPlaytestTools(),
  db = progressDatabase();
try {
  const sessions = await db.$transaction(async (tx) => {
    await tx.$executeRawUnsafe("SET TRANSACTION READ ONLY");
    return tx.bdPlaytestSession.findMany({
      where: { source: "FIXTURE" },
      include: { events: true, review: true },
    });
  });
  const report = reportPlaytests(sessions);
  await writeFile(
    "docs/bd-web-09r-r1/evidence/database-fixture-report.json",
    JSON.stringify(report, null, 2),
  );
  assert(sessions.length > 0, "Automated browser fixtures available");
  assert(
    sessions.every(
      (s) =>
        s.review.cp01PlayerBlind === "NOT_TESTED" &&
        s.review.cp02PhysicalOverlay === "NOT_TESTED" &&
        s.review.cp03PlayerBlind === "NOT_TESTED",
    ),
  );
  const counts = async () => ({
    accounts: await db.bdAccount.count(),
    licenses: await db.bdExpeditionLicense.count(),
    receipts: await db.bdProgressReceipt.count(),
  });
  const before = await counts(),
    ids = sessions.map((s) => s.id).join(","),
    outputs = [];
  for (const apply of [false, true]) {
    const child = spawn(
      process.execPath,
      [
        "scripts/bd-web-09r-r1-playtest-cleanup.mjs",
        "--sessions=" + ids,
        "--source=FIXTURE",
        ...(apply ? ["--apply", "--confirm=PLAYTEST_ONLY"] : []),
      ],
      {
        windowsHide: true,
        env: process.env,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let output = "";
    child.stdout.on("data", (b) => (output += b));
    child.stderr.on("data", () => {});
    const [code] = await once(child, "exit");
    assert.equal(code, 0);
    outputs.push(JSON.parse(output));
    if (!apply)
      assert.equal(
        await db.bdPlaytestSession.count({
          where: { id: { in: sessions.map((s) => s.id) } },
        }),
        sessions.length,
      );
  }
  const after = await counts();
  assert.deepEqual(after, before);
  assert.equal(
    await db.bdPlaytestSession.count({
      where: { id: { in: sessions.map((s) => s.id) } },
    }),
    0,
  );
  await writeFile(
    "docs/bd-web-09r-r1/evidence/cleanup-isolation.json",
    JSON.stringify(
      {
        status: "PASS",
        source: "FICTIONAL BROWSER FIXTURES ONLY",
        before,
        after,
        outputs,
        humanGates: "NOT_TESTED",
      },
      null,
      2,
    ),
  );
  console.log(
    JSON.stringify({
      status: "PASS",
      fixtures: sessions.length,
      commercialCountsPreserved: true,
      humanGates: "NOT_TESTED",
    }),
  );
} finally {
  await db.$disconnect();
}
