"use server";
import { recoverProgress } from "./actions";
import { projectFieldArchive } from "./archive-catalog.server";
import type { FieldArchiveSnapshot } from "./archive-model";
// Caller supplies only the expedition identifier; no client progress or unlock input is accepted.
export async function loadFieldArchive(
  expeditionId: string,
): Promise<FieldArchiveSnapshot | null> {
  const result = await recoverProgress(expeditionId);
  return result.status === "ok" && result.snapshot
    ? projectFieldArchive(result.snapshot)
    : null;
}
