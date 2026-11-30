import { ArchiveRoom } from "./ArchiveRoom";
import type { Expedition } from "./model";
import { permits, type Progress } from "./progress";
export function FieldArchive({
  expedition,
  progress,
  onReveal,
  authorityKey,
}: {
  expedition: Expedition;
  progress: Progress;
  authorityKey?: string;
  onReveal?: (id: string) => void;
}) {
  return (
    <>
      <ArchiveRoom expeditionId={expedition.id} authorityKey={authorityKey} />
      <section id="bd-physical-guidance" aria-labelledby="bd-guidance-title">
        <div className="bd-section-heading">
          <div>
            <p className="bd-eyebrow">Consulta física</p>
            <h2 id="bd-guidance-title">De volta à mesa.</h2>
          </div>
        </div>
        <p>
          Este arquivo orienta o acesso aos materiais físicos. Os documentos
          permanecem sobre a mesa.
        </p>
        <div className="bd-record-grid">
          {expedition.archiveEntries.map((a) => {
            const available = permits(a.unlockRule, progress),
              revealed = available && progress.revealed.includes(a.entryId);
            return (
              <article
                key={a.entryId}
                className={
                  "bd-record " + (available ? "is-available" : "is-locked")
                }
                data-entry={a.entryId}
                data-state={
                  available ? (revealed ? "REVEALED" : "AVAILABLE") : "LOCKED"
                }
              >
                <p className="bd-eyebrow">
                  {available ? (revealed ? "REVEALED" : "AVAILABLE") : "LOCKED"}
                </p>
                <h3>{available ? a.title : "Registro reservado"}</h3>
                {available ? (
                  <>
                    <p>{a.physicalReference}</p>
                    <p>{a.content}</p>
                    {!revealed && onReveal && (
                      <button
                        className="bd-text-button"
                        onClick={() => onReveal(a.entryId)}
                      >
                        Marcar orientação como lida
                      </button>
                    )}
                  </>
                ) : (
                  <p>
                    Continue a investigação física para desbloquear este
                    registro.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
