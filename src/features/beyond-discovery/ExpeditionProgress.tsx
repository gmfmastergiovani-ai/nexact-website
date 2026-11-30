import type { Expedition } from "./model";
import { stageState, type Progress } from "./progress";
export { stageState } from "./progress";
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
      </div>
      <ol className="bd-stages">
        {expedition.stages.map((s, i) => {
          const state = stageState(s, progress);
          return (
            <li
              key={s.id}
              data-state={state}
              aria-label={s.label + " — " + state}
            >
              <span className="bd-stage-dot" aria-hidden="true">
                {state === "COMPLETED" ? "✓" : String(i + 1).padStart(2, "0")}
              </span>
              <strong>{s.label}</strong>
              <span className="bd-stage-state">{state}</span>
            </li>
          );
        })}
      </ol>
      <p className="bd-small">
        Os estágios acompanham sua investigação. Abra materiais físicos somente
        quando a progressão e os documentos permitirem.
      </p>
    </section>
  );
}
