import "server-only";
import { cookies } from "next/headers";
import { progressDatabase } from "../database.server";
import { playtestEnabled } from "./runtime.server";
import { PlaytestService } from "./service.server";
import type { AuthorityResult, Mutation } from "../authority-model";
import type { Expedition } from "../model";
import { observeMutation } from "./projection";
export const playtestCookie = (id: string) => "bd-playtest-" + id.toLowerCase();
export function playtestService() {
  return new PlaytestService(
    progressDatabase(),
    process.env.BD_PLAYTEST_SECRET!,
  );
}
export async function observeResult(
  e: Expedition,
  input: Mutation,
  result: AuthorityResult,
) {
  if (!playtestEnabled() || !result.snapshot) return;
  try {
    const token = (await cookies()).get(playtestCookie(e.id))?.value;
    if (!token) return;
    const events = observeMutation(e, input, result);
    if (events.length)
      await playtestService().record(
        token,
        result.snapshot.sessionId,
        result.snapshot.epoch,
        input.key,
        events,
      );
  } catch {
    // Telemetry never participates in the signed progression transaction.
    console.warn(
      JSON.stringify({ scope: "bd-playtest", event: "playtest_error" }),
    );
  }
}
