import { bdAssetUrl } from "../deployment";
import Image from "next/image";
import Link from "next/link";
import { expeditions, expeditionPath } from "../registry";
export const metadata = { title: "Expedition Archive" };
export default function ArchivePage() {
  return (
    <div className="bd-page bd-library">
      <div className="bd-library-heading">
        <p className="bd-eyebrow">Beyond Discovery / Collection 01</p>
        <h1>
          Expedition
          <br />
          <em>Archive.</em>
        </h1>
        <p className="bd-lead">
          Um arquivo de jornadas que começam sobre a sua mesa.
        </p>
        <div className="bd-library-register">
          <span>EXPEDIÇÕES CATALOGADAS</span>
          <strong>01</strong>
        </div>
      </div>
      <div className="bd-archive-list">
        {expeditions.map((entry) => (
          <article className="bd-expedition-card" key={entry.id}>
            <div className="bd-card-cover">
              <Image
                src={bdAssetUrl("expedition-table.png")}
                unoptimized={/^https?:/.test(
                  bdAssetUrl("expedition-table.png"),
                )}
                alt="Imagem conceitual de uma mesa com mapas, caderno e bússola."
                fill
                sizes="(max-width: 800px) 90vw, 40vw"
              />
              <div className="bd-cover-label">
                <span>EXPEDITION FILE</span>
                <strong>{entry.id}</strong>
                <span>BEYOND DISCOVERY</span>
              </div>
            </div>
            <div className="bd-card-copy">
              <p className="bd-eyebrow">
                Series {entry.series.id} — {entry.series.title}
              </p>
              <h2>{entry.title}</h2>
              <p>{entry.subtitle}</p>
              <div className="bd-card-facts">
                <span>{entry.estimatedDuration}</span>
                <span>{entry.playerCount}</span>
              </div>
              <p className="bd-status" title={entry.status}>
                P0 / DEVELOPMENT
              </p>
              <Link className="bd-button" href={expeditionPath(entry.id)}>
                Access Expedition <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="bd-library-note">
        <span aria-hidden="true">✳</span>
        <p>
          Uma expedição por vez.
          <br />O arquivo cresce com as histórias que estão prontas para ser
          exploradas.
        </p>
      </div>
    </div>
  );
}
