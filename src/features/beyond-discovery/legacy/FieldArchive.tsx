import type { Expedition } from "./model";
import { isUnlocked } from "./progress";
import type { Progress } from "./progress";
// P0 FIXTURE — NOT CANONICAL GAME CONTENT.
// Masking is narrative UX, not authorization. Real protected media must be server-delivered.
export function FieldArchive({
  expedition,
  progress,
}: {
  expedition: Expedition;
  progress: Progress;
}) {
  return (
    <>
      <section
        id="bd-field"
        className="bd-field-section"
        aria-labelledby="bd-field-title"
      >
        <div className="bd-section-heading">
          <div>
            <p className="bd-eyebrow">Field archive</p>
            <h2 id="bd-field-title">O que a expedição revela.</h2>
          </div>
          <span className="bd-small">Registros complementares</span>
        </div>
        <div className="bd-category-strip" aria-label="Categorias do arquivo">
          {["Photographs", "Field records", "Audio", "Video", "Documents"].map(
            (category) => (
              <span key={category}>{category}</span>
            ),
          )}
        </div>
        <div className="bd-record-grid">
          {expedition.unlockables.map((item) => {
            const available = isUnlocked(item.unlockAfter, progress);
            return (
              <article
                key={item.id}
                className={
                  "bd-record " + (available ? "is-available" : "is-locked")
                }
                data-state={available ? "AVAILABLE" : "LOCKED"}
              >
                <p className="bd-eyebrow">
                  Field records / {available ? "AVAILABLE" : "LOCKED"}
                </p>
                <span className="bd-record-symbol" aria-hidden="true">
                  {available ? "↗" : "◇"}
                </span>
                <h3>{available ? item.title : "Registro reservado"}</h3>
                {available ? (
                  <p>{item.content}</p>
                ) : (
                  <p>
                    Bloqueado · Verifique o checkpoint {item.unlockAfter} para
                    acessar.
                  </p>
                )}
              </article>
            );
          })}
          <article className="bd-record is-locked" data-state="LOCKED">
            <p className="bd-eyebrow">Photographs / LOCKED</p>
            <span className="bd-record-symbol" aria-hidden="true">
              ▧
            </span>
            <h3>Acervo reservado</h3>
            <p>Novos registros aparecem apenas quando a expedição permitir.</p>
          </article>
        </div>
      </section>
      <section
        id="bd-media"
        className="bd-media-section"
        aria-labelledby="bd-media-title"
      >
        <div className="bd-section-heading">
          <div>
            <p className="bd-eyebrow">Media</p>
            <h2 id="bd-media-title">Uma outra camada do arquivo.</h2>
          </div>
        </div>
        <div className="bd-media-grid">
          {expedition.media.map((media) => {
            const available = isUnlocked(media.unlockCondition, progress);
            return (
              <article
                key={media.id}
                className={
                  "bd-media-card " + (available ? "is-available" : "is-locked")
                }
                data-state={available ? "AVAILABLE" : "LOCKED"}
              >
                <p className="bd-eyebrow">
                  {media.type.toUpperCase()} /{" "}
                  {available ? "AVAILABLE" : "LOCKED"}
                </p>
                <h3>{available ? media.title : "Mídia reservada"}</h3>
                {available ? (
                  <>
                    <p>{media.description}</p>
                    {media.type === "audio" && media.source ? (
                      <>
                        <div className="bd-waveform" aria-hidden="true">
                          {Array.from({ length: 35 }, (_, i) => (
                            <span
                              key={i}
                              style={{
                                height: `${12 + ((i * 17 + 7) % 39)}px`,
                              }}
                            />
                          ))}
                        </div>
                        <audio
                          controls
                          preload="none"
                          src={media.source}
                          aria-label={media.title}
                        >
                          Seu navegador não suporta áudio.
                        </audio>
                        <details>
                          <summary>Descrição do áudio</summary>
                          <p>{media.transcript}</p>
                        </details>
                      </>
                    ) : (
                      <p className="bd-muted">
                        Documento previsto · Mídia ainda não adicionada.
                      </p>
                    )}
                  </>
                ) : (
                  <p>Mídia bloqueada · Checkpoint {media.unlockCondition}.</p>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
