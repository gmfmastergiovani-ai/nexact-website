"use client";
import { SceneExperience } from "./site17/SceneExperience";
import { bdHref } from "./deployment";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AvailableRecord } from "./archive-model";
export function ArchiveViewer({
  record,
  onClose,
  onRelated,
}: {
  record: AvailableRecord;
  onClose: () => void;
  onRelated: (id: string) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    viewport = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1),
    [pan, setPan] = useState({ x: 0, y: 0 });
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  useEffect(() => {
    const el = dialog.current,
      previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    el?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      el?.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  const media = record.media;
  const picture =
    media &&
    (media.mediaType === "IMAGE" ||
      media.mediaType === "PANORAMA" ||
      media.mediaType === "DOCUMENT_FRAGMENT")
      ? media
      : null;
  function changeZoom(value: number) {
    setZoom(Math.max(1, Math.min(3, value)));
    setPan({ x: 0, y: 0 });
  }
  function move(dx: number, dy: number) {
    const box = viewport.current?.getBoundingClientRect();
    const maxX = ((box?.width ?? 0) * (zoom - 1)) / 2,
      maxY = ((box?.height ?? 0) * (zoom - 1)) / 2;
    setPan((p) => ({
      x: Math.max(-maxX, Math.min(maxX, p.x + dx)),
      y: Math.max(-maxY, Math.min(maxY, p.y + dy)),
    }));
  }
  return (
    <dialog
      ref={dialog}
      className="bd-viewer"
      aria-labelledby="bd-viewer-title"
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const items = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], [tabindex="0"], summary, audio[controls], video[controls]',
          ),
        ].filter((el) => el.getClientRects().length > 0);
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="bd-viewer-top">
        <p className="bd-eyebrow">
          Field archive / {record.entryId.toUpperCase()}
        </p>
        <button
          className="bd-text-button"
          onClick={onClose}
          autoFocus
          aria-label="Fechar registro"
        >
          Fechar ×
        </button>
      </div>
      <h2 id="bd-viewer-title">{record.title}</h2>
      {media?.mediaType === "EXPERIENCE_3D" && (
        <SceneExperience
          expeditionId={record.expeditionId}
          sceneId={media.sceneId}
        />
      )}
      {picture && (
        <>
          <div
            className="bd-viewer-controls"
            role="group"
            aria-label="Controles da imagem"
          >
            <button
              onClick={() => changeZoom(zoom - 0.5)}
              disabled={zoom <= 1}
              aria-label="Reduzir imagem"
            >
              −
            </button>
            <output aria-live="polite">{Math.round(zoom * 100)}%</output>
            <button
              onClick={() => changeZoom(zoom + 0.5)}
              disabled={zoom >= 3}
              aria-label="Ampliar imagem"
            >
              +
            </button>
            <button onClick={() => changeZoom(1)}>Restaurar imagem</button>
          </div>
          <div
            ref={viewport}
            className="bd-viewer-canvas"
            tabIndex={0}
            role="group"
            aria-label="Imagem ampliável. Use mais e menos para zoom e setas para mover."
            onKeyDown={(e) => {
              if (
                [
                  "ArrowLeft",
                  "ArrowRight",
                  "ArrowUp",
                  "ArrowDown",
                  "+",
                  "=",
                  "-",
                  "0",
                ].includes(e.key)
              )
                e.preventDefault();
              if (e.key === "+" || e.key === "=") changeZoom(zoom + 0.5);
              if (e.key === "-") changeZoom(zoom - 0.5);
              if (e.key === "0") changeZoom(1);
              if (e.key === "ArrowLeft") move(40, 0);
              if (e.key === "ArrowRight") move(-40, 0);
              if (e.key === "ArrowUp") move(0, 40);
              if (e.key === "ArrowDown") move(0, -40);
            }}
            onPointerDown={(e) => {
              pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const previous = pointers.current.get(e.pointerId);
              if (!previous) return;
              const other = [...pointers.current.entries()].find(
                ([id]) => id !== e.pointerId,
              )?.[1];
              if (other) {
                const oldDistance = Math.hypot(
                  previous.x - other.x,
                  previous.y - other.y,
                );
                const distance = Math.hypot(
                  e.clientX - other.x,
                  e.clientY - other.y,
                );
                if (oldDistance > 0)
                  changeZoom((zoom * distance) / oldDistance);
              } else move(e.clientX - previous.x, e.clientY - previous.y);
              pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
            }}
            onPointerUp={(e) => pointers.current.delete(e.pointerId)}
            onPointerCancel={(e) => pointers.current.delete(e.pointerId)}
            onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
          >
            <Image
              src={picture.asset}
              alt={picture.caption}
              width={picture.width}
              height={picture.height}
              unoptimized
              draggable={false}
              style={{
                transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              }}
            />
          </div>
          <p className="bd-caption">{picture.caption}</p>
          <p className="bd-caption">{picture.credits}</p>
        </>
      )}
      {media?.mediaType === "AUDIO" && (
        <figure>
          <audio
            controls
            preload="none"
            src={media.asset}
            aria-label={record.title}
          />
          <figcaption>{media.caption}</figcaption>
          <details>
            <summary>Transcrição do áudio</summary>
            <p>{media.transcript}</p>
          </details>
        </figure>
      )}
      {media?.mediaType === "VIDEO" && (
        <figure>
          <video
            controls
            preload="none"
            src={media.asset}
            aria-label={record.title}
          >
            <track
              kind="captions"
              src={media.captions}
              srcLang="pt-BR"
              label="Português"
              default
            />
          </video>
          <figcaption>{media.caption}</figcaption>
          <details>
            <summary>Transcrição do vídeo</summary>
            <p>{media.transcript}</p>
          </details>
        </figure>
      )}
      <div className="bd-viewer-reading">
        <p className="bd-record-prose">{record.content}</p>
        <dl className="bd-record-metadata">
          <div>
            <dt>Fonte</dt>
            <dd>{record.source}</dd>
          </div>
          <div>
            <dt>Edição</dt>
            <dd>
              {record.author} · {record.date}
            </dd>
          </div>
          {record.physicalReference && (
            <div>
              <dt>Referência física</dt>
              <dd>{record.physicalReference} · consulta sobre a mesa</dd>
            </div>
          )}
        </dl>
        {!!record.relatedEntries.length && (
          <nav aria-label="Registros relacionados">
            <p className="bd-eyebrow">Related records</p>
            {record.relatedEntries.map((r) => (
              <button
                className="bd-related"
                key={r.entryId}
                onClick={() => onRelated(r.entryId)}
              >
                {r.title} <span aria-hidden="true">↗</span>
              </button>
            ))}
          </nav>
        )}
        <a
          className="bd-text-button"
          href={bdHref(
            "archive",
            record.expeditionId.toLowerCase(),
            "record",
            record.entryId,
          )}
        >
          Link deste registro ↗
        </a>
      </div>
    </dialog>
  );
}
