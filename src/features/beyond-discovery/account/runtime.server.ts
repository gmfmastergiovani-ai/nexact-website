import "server-only";
// Explicit runtime isolation, independent of a production-optimized Next build.
export function isolatedAccountRuntime() {
  if (process.env.BD_RUNTIME_ENV !== "isolated-test") return false;
  try {
    const u = new URL(
      process.env.BD_DATABASE_URL || process.env.DATABASE_URL || "",
    );
    return (
      u.hostname === "127.0.0.1" &&
      u.port === "55432" &&
      /^\/bd_web04_(test|restore|preview)$/.test(u.pathname)
    );
  } catch {
    return false;
  }
}
export function legacyTestEntitlement() {
  return (
    isolatedAccountRuntime() && process.env.BD_TEST_LEGACY_ENTITLEMENT === "1"
  );
}
