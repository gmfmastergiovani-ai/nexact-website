import type { Expedition } from "./model";
export type Progress = {
  version: 1;
  completed: string[];
  hints: Record<string, string[]>;
  ending: string | null;
};
export const emptyProgress = (): Progress => ({
  version: 1,
  completed: [],
  hints: {},
  ending: null,
});
export const storageKey = (id: string) => `beyond-discovery:p0:v1:${id}`;
export const isUnlocked = (checkpoint: string, progress: Progress) =>
  progress.completed.includes(checkpoint);
export function parseProgress(
  raw: string | null,
  expedition: Expedition,
): Progress {
  try {
    const input = JSON.parse(raw ?? "null");
    if (!input || input.version !== 1 || !Array.isArray(input.completed))
      return emptyProgress();
    const ids = expedition.checkpoints.map((entry) => entry.id);
    const completed = [
      ...new Set<string>(
        input.completed.filter(
          (id: unknown) => typeof id === "string" && ids.includes(id),
        ),
      ),
    ];
    const hints: Record<string, string[]> = {};
    for (const id of ids) {
      const values: unknown = input.hints?.[id];
      if (Array.isArray(values))
        hints[id] = values
          .slice(0, 3)
          .filter(
            (value): value is string =>
              typeof value === "string" && value.length <= 1000,
          );
    }
    const ending =
      expedition.endings.find(
        (entry) =>
          entry.id === input.ending && completed.includes(entry.unlockAfter),
      )?.id ?? null;
    return { version: 1, completed, hints, ending };
  } catch {
    return emptyProgress();
  }
}
export function completeCheckpoint(
  progress: Progress,
  checkpoint: string,
): Progress {
  return {
    ...progress,
    completed: [...new Set([...progress.completed, checkpoint])],
  };
}
