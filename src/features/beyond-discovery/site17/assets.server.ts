import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { isFidelity } from "./fidelity";
export const ASSET_IDS = [
  "p01",
  "p02",
  "p03",
  "p04",
  "p05",
  "p06",
  "p07",
] as const;
export const INTERIOR_ASSET_IDS = ["q", "n", "r"].flatMap((prefix) =>
  Array.from({ length: 9 }, (_, i) => prefix + String(i).padStart(2, "0")),
);
export const SURFACE_ASSET_IDS = Array.from(
  { length: 8 },
  (_, i) => "t" + String(i + 1).padStart(2, "0"),
);
export async function readAppearanceAsset(id: string, quality: string) {
  if (
    !(
      ASSET_IDS.includes(id as (typeof ASSET_IDS)[number]) ||
      INTERIOR_ASSET_IDS.includes(id) ||
      SURFACE_ASSET_IDS.includes(id)
    ) ||
    !isFidelity(quality)
  )
    return null;
  try {
    return await readFile(
      join(
        process.cwd(),
        "src/features/beyond-discovery/site17/assets",
        id + "-" + quality + ".webp",
      ),
    );
  } catch {
    return null;
  }
}
