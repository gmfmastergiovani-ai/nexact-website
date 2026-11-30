import "server-only";
// Separate explicit permission; a production-optimized isolated harness is not commercial production.
export function playtestEnabled(env: NodeJS.ProcessEnv = process.env) {
  if (env.BD_PLAYTEST_MODE !== "on") return false;
  if (
    !["development", "test", "isolated-test", "authorized-playtest"].includes(
      env.BD_RUNTIME_ENV ?? "",
    )
  )
    return false;
  if (
    env.BD_RUNTIME_ENV === "authorized-playtest" &&
    env.BD_PLAYTEST_AUTHORIZED !== "1"
  )
    return false;
  if (
    ["development", "test"].includes(env.BD_RUNTIME_ENV ?? "") &&
    env.NODE_ENV === "production"
  )
    return false;
  if (env.BD_RUNTIME_ENV === "isolated-test") {
    try {
      const u = new URL(env.BD_DATABASE_URL || env.DATABASE_URL || "");
      if (
        u.hostname !== "127.0.0.1" ||
        u.port !== "55432" ||
        !/^\/bd_web04_(test|restore|preview)$/.test(u.pathname)
      )
        return false;
    } catch {
      return false;
    }
  }
  return !!env.BD_PLAYTEST_SECRET && env.BD_PLAYTEST_SECRET.length >= 32;
}
