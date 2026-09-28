import type { FixtureEngines, FixtureKind } from "./types";

export async function loadFixture<K extends FixtureKind>(
  kind: K,
): Promise<FixtureEngines[K]> {
  switch (kind) {
    case "scalar":
      return (await import("./scalar"))
        .scalarFixtureEngine as FixtureEngines[K];
    case "table":
      return (await import("./table")).tableFixtureEngine as FixtureEngines[K];
    case "file":
      return (await import("./file")).fileFixtureEngine as FixtureEngines[K];
  }
}
