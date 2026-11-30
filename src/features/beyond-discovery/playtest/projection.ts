import type { AuthorityResult, Mutation } from "../authority-model";
import type { Expedition } from "../model";
import { permits } from "../progress";
import type { Observation } from "./model";
export function currentStage(e: Expedition, p: AuthorityResult["snapshot"]) {
  if (!p) return e.stages[0].id;
  return (
    e.stages.find(
      (s) =>
        permits(s.unlockRule, p.progress) &&
        !permits(s.completeRule, p.progress),
    )?.id ?? e.stages.at(-1)!.id
  );
}
export function observeMutation(
  e: Expedition,
  input: Mutation,
  result: AuthorityResult,
): Observation[] {
  const s = result.snapshot;
  if (
    !s ||
    input.epoch !== s.epoch ||
    !["ok", "incorrect"].includes(result.status)
  )
    return [];
  const c = input.command,
    records =
      s.revision > input.revision
        ? s.receipts.slice(-(s.revision - input.revision))
        : [];
  const events: Observation[] = [];
  if (
    c.type === "checkpoint" &&
    (result.status === "incorrect" ||
      records.some(
        (r) => r.event.type === "CHECKPOINT_ACCEPTED" && r.event.id === c.id,
      ))
  )
    events.push({
      type: "CHECKPOINT_ATTEMPTED",
      checkpointId: c.id,
      accepted: result.status === "ok",
    });
  for (const r of records) {
    const x = r.event;
    if (
      c.type === "checkpoint" &&
      x.type === "CHECKPOINT_ACCEPTED" &&
      x.id === c.id
    )
      events.push({ type: "CHECKPOINT_COMPLETED", checkpointId: x.id });
    if (
      c.type === "hint" &&
      x.type === "HINT_REVEALED" &&
      x.id === c.id &&
      x.level === c.level
    )
      events.push({
        type: `HINT_${x.level}_REVEALED` as Observation["type"],
        checkpointId: x.id,
      });
    if (
      c.type === "milestone" &&
      x.type === "MILESTONE_CONFIRMED" &&
      x.id === c.id
    )
      events.push({ type: "MILESTONE_CONFIRMED", milestoneId: x.id });
  }
  if (events.length)
    events.push({ type: "STAGE_ENTERED", stageId: currentStage(e, s) });
  if (
    c.type === "milestone" &&
    s.completed &&
    records.some((r) => r.event.type === "EXPEDITION_COMPLETED")
  )
    events.push({ type: "PLAYTEST_COMPLETED" });
  return events;
}
