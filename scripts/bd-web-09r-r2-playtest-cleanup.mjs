import { loadPlaytestTools, args } from "./bd-web-09r-r2-runtime.mjs";
const { progressDatabase, playtestEnabled } = loadPlaytestTools(),
  a = args();
if (
  !playtestEnabled() ||
  !a.sessions ||
  !["FIXTURE", "OBSERVED"].includes(a.source)
)
  throw Error("Authorized mode and explicit session IDs/source required");
const ids = a.sessions.split(",");
if (ids.length > 1000 || ids.some((id) => !/^[a-f0-9-]{36}$/.test(id)))
  throw Error("Invalid session IDs");
if (a.apply && a.confirm !== "PLAYTEST_ONLY")
  throw Error("Explicit --confirm=PLAYTEST_ONLY required");
const db = progressDatabase(),
  where = { id: { in: ids }, source: a.source };
try {
  const count = await db.bdPlaytestSession.count({ where });
  if (a.apply) await db.bdPlaytestSession.deleteMany({ where });
  console.log(
    JSON.stringify({
      mode: a.apply ? "APPLY_PLAYTEST_ONLY" : "DRY_RUN",
      matched: count,
      commercialTablesTouched: false,
    }),
  );
} finally {
  await db.$disconnect();
}
