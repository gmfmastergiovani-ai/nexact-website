import type { Expedition, Rule } from "./model";
import {
  emptyProgress,
  permits,
  completeCheckpoint,
  acknowledge,
  startStage,
  type Progress,
} from "./progress";
import type { ProgressEvent } from "./authority-model";
export const canUnlock = (rule: Rule, p: Progress) => permits(rule, p);
export const canAttemptCheckpoint = (e: Expedition, p: Progress, id: string) =>
  !!e.checkpoints.find((c) => c.id === id && permits(c.unlockRule, p));
export const canConfirmMilestone = (e: Expedition, p: Progress, id: string) =>
  !!e.milestones.find((m) => m.id === id && permits(m.unlockRule, p));
export function validateTransition(
  e: Expedition,
  p: Progress,
  event: ProgressEvent,
) {
  switch (event.type) {
    case "CHECKPOINT_ACCEPTED":
      return (
        canAttemptCheckpoint(e, p, event.id) &&
        !p.completed.includes(event.id) &&
        e.checkpoints.some(
          (c) =>
            c.id === event.id &&
            (
              c.acceptedAnswerPolicyVersions ?? [c.answerPolicyVersion]
            ).includes(event.answerPolicyVersion),
        )
      );
    case "MILESTONE_CONFIRMED":
      return (
        canConfirmMilestone(e, p, event.id) && !p.milestones.includes(event.id)
      );
    case "HINT_REVEALED":
      return (
        canAttemptCheckpoint(e, p, event.id) &&
        event.level >= 1 &&
        event.level <= 3 &&
        event.level === (p.hints[event.id]?.length ?? 0) + 1
      );
    case "EXPEDITION_COMPLETED":
      return permits(e.completion, p);
    case "EXPEDITION_RESET":
      return false;
    default:
      return false;
  }
}
export function deriveProgress(
  e: Expedition,
  events: ProgressEvent[],
  hint: (id: string, n: number) => string,
) {
  let p = emptyProgress(e.id),
    completed = false;
  for (let i = 0; i < events.length; i++) {
    const event = events[i];
    if (event.type === "EXPEDITION_RESET") {
      if (i !== 0) throw new Error("Invalid reset sequence");
      continue;
    }
    if (
      (completed && event.type !== "HINT_REVEALED") ||
      !validateTransition(e, p, event)
    )
      throw new Error("Invalid transition");
    switch (event.type) {
      case "CHECKPOINT_ACCEPTED":
        p = completeCheckpoint(e, p, event.id);
        break;
      case "MILESTONE_CONFIRMED":
        p = acknowledge(e, p, event.id);
        break;
      case "HINT_REVEALED": {
        const c = e.checkpoints.find((c) => c.id === event.id)!;
        p = {
          ...startStage(e, p, c.stage),
          hints: {
            ...p.hints,
            [event.id]: [
              ...(p.hints[event.id] ?? []),
              hint(event.id, event.level),
            ],
          },
        };
        break;
      }
      case "EXPEDITION_COMPLETED":
        completed = true;
        break;
    }
  }
  return { progress: p, completed };
}
