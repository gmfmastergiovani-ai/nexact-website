"use client";
import { usePlaytestEnabled } from "./playtest/PlaytestPanel";
import { observeArchive } from "./playtest/actions";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { loadFieldArchive } from "./archive-actions";
import type { AvailableRecord, FieldArchiveSnapshot } from "./archive-model";
const ArchiveViewer = dynamic(
  () => import("./ArchiveViewer").then((m) => m.ArchiveViewer),
  { ssr: false },
);
const labels = {
  "FIELD RECORDS": "Registros de campo",
  MEDIA: "Imagens",
  MAPS: "Cartografia",
  EPIGRAPHY: "Epigrafia",
};
export function ArchiveRoom({
  expeditionId,
  authorityKey = "",
  recordId,
}: {
  expeditionId: string;
  authorityKey?: string;
  recordId?: string;
}) {
  const [loaded, setLoaded] = useState<{
    key: string;
    value: FieldArchiveSnapshot | null;
  } | null>(null);
  const [selected, setSelected] = useState<string | null>(recordId ?? null),
    [category, setCategory] = useState("all"),
    [retry, setRetry] = useState(0);
  const previous = useRef<{ epoch: string; count: number } | null>(null);
  const [updated, setUpdated] = useState(false);
  useEffect(() => {
    if (!authorityKey) return;
    let alive = true;
    void loadFieldArchive(expeditionId)
      .then((value) => {
        if (!alive) return;
        // An old response must never restore a catalog from before reset.
        if (value && `${value.epoch}:${value.revision}` !== authorityKey)
          return;
        const count =
          value?.entries.filter((e) => e.state === "AVAILABLE").length ?? 0;
        setUpdated(
          !!value &&
            previous.current?.epoch === value.epoch &&
            count > previous.current.count,
        );
        previous.current = value ? { epoch: value.epoch, count } : null;
        setLoaded({ key: authorityKey, value });
      })
      .catch(() => {
        if (alive) setLoaded({ key: authorityKey, value: null });
      });
    return () => {
      alive = false;
    };
  }, [expeditionId, authorityKey, retry]);
  const archive = loaded?.key === authorityKey ? loaded.value : null;
  const available = (archive?.entries ?? []).filter(
    (e): e is AvailableRecord => e.state === "AVAILABLE",
  );
  const categories = [...new Set(available.map((e) => e.category))];
  const filter = categories.some((c) => c === category) ? category : "all";
  const open = available.find((e) => e.entryId === selected);
  const observing = usePlaytestEnabled();
  const openId = open?.entryId;
  useEffect(() => {
    if (observing && openId) void observeArchive(expeditionId, openId);
  }, [observing, expeditionId, openId]);
  const media = available.filter(
    (e) => e.media && e.media.mediaType !== "EXPERIENCE_3D",
  );
  return (
    <>
      <section
        id="bd-field"
        className="bd-archive-room"
        aria-labelledby="bd-field-title"
        data-archive-ready={!!archive}
      >
        <div className="bd-archive-masthead">
          <div>
            <p className="bd-eyebrow">Field archive / {expeditionId}</p>
            <h2 id="bd-field-title">
              {archive?.completed
                ? "Expedition archived."
                : "O acervo entre as descobertas."}
            </h2>
          </div>
          <span className="bd-catalog-seal" aria-hidden="true">
            BD
            <br />
            ARQUIVO
          </span>
        </div>
        <p className="bd-archive-intro">
          Um lugar para retornar aos registros, observar detalhes e aproximar
          referências. A investigação continua sobre a mesa.
        </p>
        <p className="bd-archive-update" role="status">
          {updated
            ? "ARQUIVO ATUALIZADO · Novo registro disponível."
            : archive
              ? `${available.length} registros disponíveis para consulta.`
              : "Conferindo acesso ao acervo…"}
        </p>
        {loaded?.key === authorityKey && !archive && (
          <p role="alert">
            Não foi possível consultar o arquivo.{" "}
            <button
              className="bd-text-button"
              onClick={() => setRetry((n) => n + 1)}
            >
              Tentar novamente
            </button>
          </p>
        )}
        {recordId &&
          archive &&
          !available.some((e) => e.entryId === recordId) && (
            <article className="bd-reserved">
              <h3>Registro reservado</h3>
              <p>Continue a investigação física.</p>
            </article>
          )}
        {categories.length > 1 && (
          <nav
            className="bd-archive-filters"
            aria-label="Categorias do arquivo"
          >
            <button
              aria-pressed={filter === "all"}
              onClick={() => setCategory("all")}
            >
              Todos
            </button>
            {categories.map((c) => (
              <button
                key={c}
                aria-pressed={filter === c}
                onClick={() => setCategory(c)}
              >
                {labels[c]}
              </button>
            ))}
          </nav>
        )}
        <div className="bd-archive-shelves">
          {(archive?.entries ?? [])
            .filter(
              (e) =>
                filter === "all" ||
                (e.state === "AVAILABLE" && e.category === filter),
            )
            .map((entry, index) =>
              entry.state === "LOCKED" ? null : (
                <article
                  className="bd-archive-item"
                  key={entry.entryId}
                  data-record={entry.entryId}
                  data-state="AVAILABLE"
                >
                  <span className="bd-shelf-number" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="bd-eyebrow">{labels[entry.category]}</p>
                    <h3>
                      <button onClick={() => setSelected(entry.entryId)}>
                        {entry.title} <span aria-hidden="true">↗</span>
                      </button>
                    </h3>
                    <p>{entry.content}</p>
                    <span className="bd-caption">{entry.date}</span>
                  </div>
                </article>
              ),
            )}
        </div>

        {archive &&
          filter === "all" &&
          archive.entries.some((e) => e.state === "LOCKED") && (
            <details className="bd-reserved-index">
              <summary>
                {archive.entries.filter((e) => e.state === "LOCKED").length}{" "}
                registros reservados{" "}
                <span>Continue a investigação física.</span>
              </summary>
              <div className="bd-reserved-list">
                {archive.entries
                  .filter((e) => e.state === "LOCKED")
                  .map((e) => (
                    <article
                      className="bd-reserved"
                      key={e.entryId}
                      data-record={e.entryId}
                      data-state="LOCKED"
                    >
                      <h3>Registro reservado</h3>
                      <p>Continue a investigação física.</p>
                    </article>
                  ))}
              </div>
            </details>
          )}
        {archive && (
          <section
            className="bd-archive-timeline"
            aria-label="Percurso da investigação"
          >
            <p className="bd-eyebrow">Caderno de percurso</p>
            <h3>
              {archive.completed
                ? "Uma investigação, reunida."
                : "O arquivo acompanha seus passos."}
            </h3>
            <ol>
              {archive.timeline.map((t) => (
                <li
                  key={t.id}
                  data-state={t.available ? "AVAILABLE" : "LOCKED"}
                >
                  {t.available ? (
                    <button onClick={() => setSelected(t.id)}>{t.title}</button>
                  ) : (
                    <span>Registro reservado</span>
                  )}
                </li>
              ))}
            </ol>
          </section>
        )}
      </section>
      <section
        id="bd-media"
        className="bd-archive-media"
        aria-labelledby="bd-media-title"
      >
        <p className="bd-eyebrow">Media / acervo visual</p>
        <h2 id="bd-media-title">Um olhar mais próximo.</h2>
        <p>Imagens complementares, com contexto e procedência.</p>
        <div className="bd-media-shelf">
          {media.map((e) => {
            const image =
              e.media &&
              ["IMAGE", "PANORAMA", "DOCUMENT_FRAGMENT"].includes(
                e.media.mediaType,
              ) &&
              "width" in e.media
                ? e.media
                : null;
            return (
              <figure key={e.entryId}>
                <button
                  className="bd-media-open"
                  onClick={() => setSelected(e.entryId)}
                  aria-label={"Abrir imagem: " + e.title}
                >
                  {image && (
                    <Image
                      src={image.asset}
                      alt={image.caption}
                      width={image.width}
                      height={image.height}
                      sizes="(max-width: 768px) 100vw, 800px"
                      unoptimized
                      loading="lazy"
                    />
                  )}
                  <span>
                    {e.title} <span aria-hidden="true">↗</span>
                  </span>
                </button>
                {image && <figcaption>{image.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      </section>
      {open && (
        <ArchiveViewer
          key={open.entryId}
          record={open}
          onClose={() => setSelected(null)}
          onRelated={setSelected}
        />
      )}
    </>
  );
}
