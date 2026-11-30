import type { Expedition, Rule, ContentState, Stage } from "./model";
export type Progress = {
  version: 2;
  expeditionId: string;
  completed: string[];
  milestones: string[];
  started: string[];
  revealed: string[];
  hints: Record<string, string[]>;
};
export const emptyProgress = (id = "BD-101"): Progress => ({
  version: 2,
  expeditionId: id,
  completed: [],
  milestones: [],
  started: [],
  revealed: [],
  hints: {},
});
export const storageKey = (id: string) => "beyond-discovery:canonical:v2:" + id;
export function permits(rule: Rule, p: Progress) {
  return (
    (rule.checkpoints ?? []).every((id) => p.completed.includes(id)) &&
    (rule.milestones ?? []).every((id) => p.milestones.includes(id))
  );
}
export function parseProgress(raw: string | null, e: Expedition): Progress {
  const p = emptyProgress(e.id);
  try {
    const input = JSON.parse(raw ?? "null");
    if (!input || input.version !== 2 || input.expeditionId !== e.id) return p;
    // Fixed-point validation accepts only declared prerequisites; forged future-only completion is discarded.
    for (let i = 0; i < e.checkpoints.length + e.milestones.length; i++) {
      for (const c of e.checkpoints)
        if (
          Array.isArray(input.completed) &&
          input.completed.includes(c.id) &&
          permits(c.unlockRule, p) &&
          !p.completed.includes(c.id)
        )
          p.completed.push(c.id);
      for (const m of e.milestones)
        if (
          Array.isArray(input.milestones) &&
          input.milestones.includes(m.id) &&
          permits(m.unlockRule, p) &&
          !p.milestones.includes(m.id)
        )
          p.milestones.push(m.id);
    }
    p.started = e.stages
      .filter(
        (s) =>
          Array.isArray(input.started) &&
          input.started.includes(s.id) &&
          permits(s.unlockRule, p),
      )
      .map((s) => s.id);
    p.revealed = e.archiveEntries
      .filter(
        (a) =>
          Array.isArray(input.revealed) &&
          input.revealed.includes(a.entryId) &&
          permits(a.unlockRule, p),
      )
      .map((a) => a.entryId);
    for (const c of e.checkpoints) {
      const h = input.hints?.[c.id];
      if (permits(c.unlockRule, p) && Array.isArray(h))
        p.hints[c.id] = h
          .slice(0, 3)
          .filter(
            (v: unknown): v is string =>
              typeof v === "string" && v.length <= 1000,
          );
    }
    return p;
  } catch {
    return p;
  }
}
export function stageState(stage: Stage, p: Progress): ContentState {
  if (!permits(stage.unlockRule, p)) return "LOCKED";
  if (permits(stage.completeRule, p)) return "COMPLETED";
  return p.started.includes(stage.id) ? "IN_PROGRESS" : "AVAILABLE";
}
export function checkpointState(
  e: Expedition,
  p: Progress,
  id: string,
): ContentState {
  const c = e.checkpoints.find((c) => c.id === id);
  if (!c || !permits(c.unlockRule, p)) return "LOCKED";
  return p.completed.includes(id)
    ? "COMPLETED"
    : p.started.includes(c.stage)
      ? "IN_PROGRESS"
      : "AVAILABLE";
}
export function completeCheckpoint(
  e: Expedition,
  p: Progress,
  id: string,
): Progress {
  const c = e.checkpoints.find((c) => c.id === id);
  if (!c || p.expeditionId !== e.id || !permits(c.unlockRule, p)) return p;
  return {
    ...p,
    completed: [...new Set([...p.completed, id])],
    started: [...new Set([...p.started, c.stage])],
  };
}
export function acknowledge(e: Expedition, p: Progress, id: string): Progress {
  const m = e.milestones.find((m) => m.id === id);
  return !m || p.expeditionId !== e.id || !permits(m.unlockRule, p)
    ? p
    : { ...p, milestones: [...new Set([...p.milestones, id])] };
}
export function startStage(e: Expedition, p: Progress, id: string): Progress {
  const s = e.stages.find((s) => s.id === id);
  return !s || !permits(s.unlockRule, p)
    ? p
    : { ...p, started: [...new Set([...p.started, id])] };
}
export function revealEntry(e: Expedition, p: Progress, id: string): Progress {
  const a = e.archiveEntries.find((a) => a.entryId === id);
  return !a || !permits(a.unlockRule, p)
    ? p
    : { ...p, revealed: [...new Set([...p.revealed, id])] };
}
