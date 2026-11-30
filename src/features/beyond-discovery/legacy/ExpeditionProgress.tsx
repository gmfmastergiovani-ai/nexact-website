import type { Expedition } from "./model";
import type { Progress } from "./progress";
export type StageState = "LOCKED" | "AVAILABLE" | "COMPLETE";
export function stageState(
  stage: Expedition["stages"][number],
  progress: Progress,
): StageState {
  if (stage.completeAfter && progress.completed.includes(stage.completeAfter))
    return "COMPLETE";
  if (
    !stage.availableAfter ||
    progress.completed.includes(stage.availableAfter)
  )
    return "AVAILABLE";
  return "LOCKED";
}
export function ExpeditionProgress({
  expedition,
  progress,
}: {
  expedition: Expedition;
  progress: Progress;
}) {
  return (
    <section
      className="bd-stage-section"
      id="bd-progress"
      aria-labelledby="bd-stage-title"
    >
      <div className="bd-section-heading">
        <div>
          <p className="bd-eyebrow">Expedition progress</p>
          <h2 id="bd-stage-title">Cada etapa, uma nova leitura.</h2>
        </div>
        <span className="bd-status">Demonstração P0</span>
      </div>
      <ol className="bd-stages">
        {expedition.stages.map((stage, index) => {
          const state = stageState(stage, progress);
          return (
            <li
              key={stage.id}
              data-state={state}
              aria-label={stage.label + " — " + state}
            >
              <span className="bd-stage-dot" aria-hidden="true">
                {state === "COMPLETE"
                  ? "✓"
                  : String(index + 1).padStart(2, "0")}
              </span>
              <strong>{stage.label}</strong>
              <span className="bd-stage-state">{state}</span>
            </li>
          );
        })}
      </ol>
      <p className="bd-small">
        A progressão acima é ilustrativa. Nesta demonstração, mantenha seus
        envelopes físicos fechados.
      </p>
    </section>
  );
}
