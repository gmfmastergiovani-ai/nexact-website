"use client";
import { useEffect, useRef, useState } from "react";
import { usePlaytestEnabled } from "../playtest/PlaytestPanel";
import { observeScene } from "../playtest/actions";
import { bdHref } from "../deployment";
import { keyInteraction } from "./model";
import type { SceneConfig, SceneInteraction } from "./model";
import { isFidelity } from "./fidelity";
import type { ViewMode, ViewState } from "./interior-model";
import type { Fidelity } from "./fidelity";
type Runtime = {
  setMode: (mode: ViewMode) => void;
  setStation: (id: string) => void;
  setQuality: (quality: Fidelity) => void;
  interact: (command: SceneInteraction) => void;
  dispose: () => void;
};
export function SceneExperience({
  expeditionId,
  sceneId,
}: {
  expeditionId: string;
  sceneId: string;
}) {
  const observing = usePlaytestEnabled();
  const observingRef = useRef(observing);
  useEffect(() => {
    observingRef.current = observing;
  }, [observing]);
  const [mode, setMode] = useState<ViewMode>("INTERIOR");
  const [station, setStation] = useState("entrance");
  const viewState = useRef<ViewState>({
    mode: "INTERIOR",
    station: "entrance",
    yaw: 0,
    pitch: 0,
  });
  const savedQuality = useRef<Fidelity | undefined>(undefined);
  const [quality, setQuality] = useState<Fidelity>("STANDARD");
  const [open, setOpen] = useState(false),
    [attempt, setAttempt] = useState(0),
    [status, setStatus] = useState<"loading" | "ready" | "failed">("loading"),
    [config, setConfig] = useState<SceneConfig | null>(null),
    [selected, setSelected] = useState<string | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null),
    runtime = useRef<Runtime | null>(null),
    openButton = useRef<HTMLButtonElement>(null),
    closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    let alive = true;
    let activeEpoch: string | null = null;
    let opened = false;
    const abort = new AbortController();
    closeButton.current?.focus();
    const url = bdHref("archive", expeditionId.toLowerCase(), "scene", sceneId);
    async function load() {
      try {
        const start = performance.now();
        const response = await fetch(url, {
          credentials: "same-origin",
          cache: "no-store",
          signal: abort.signal,
        });
        if (!response.ok) throw Error("unavailable");
        const allowed: SceneConfig = await response.json();
        if (!alive) return;
        activeEpoch = allowed.epoch;
        setConfig(allowed);
        const { mountSite17 } = await import("./runtime");
        if (!alive || !canvas.current) return;
        runtime.current = mountSite17(
          canvas.current,
          allowed,
          () => {
            if (alive) {
              runtime.current?.dispose();
              runtime.current = null;
              setStatus("failed");
            }
          },
          {
            state: viewState.current,
            quality: savedQuality.current,
            onState: (state) => {
              viewState.current = state;
              setMode(state.mode);
              setStation(state.station);
            },
          },
        );
        const actualQuality = canvas.current.dataset.fidelity;
        if (isFidelity(actualQuality)) {
          setQuality(actualQuality);
          savedQuality.current = actualQuality;
        }
        opened = true;
        if (observingRef.current)
          void observeScene(expeditionId, "3D_OPENED", crypto.randomUUID());
        canvas.current.dataset.initMs = String(
          Math.round(performance.now() - start),
        );
        setStatus("ready");
      } catch {
        if (alive) setStatus("failed");
      }
    }
    // Revalidate on return to the page; a revoked license or reset invalidates the in-memory scene.
    async function revalidate() {
      try {
        const response = await fetch(url, {
          credentials: "same-origin",
          cache: "no-store",
          signal: abort.signal,
        });
        const next: SceneConfig | null = response.ok
          ? await response.json()
          : null;
        if (
          alive &&
          (!next || (activeEpoch !== null && next.epoch !== activeEpoch))
        ) {
          runtime.current?.dispose();
          runtime.current = null;
          setConfig(null);
          setStatus("failed");
        }
      } catch {
        if (alive) {
          runtime.current?.dispose();
          runtime.current = null;
          setConfig(null);
          setStatus("failed");
        }
      }
    }
    void load();
    window.addEventListener("focus", revalidate);
    return () => {
      if (opened && observingRef.current)
        void observeScene(expeditionId, "3D_CLOSED", crypto.randomUUID());
      alive = false;
      abort.abort();
      window.removeEventListener("focus", revalidate);
      runtime.current?.dispose();
      runtime.current = null;
    };
  }, [open, attempt, expeditionId, sceneId]);
  function close() {
    setOpen(false);
    setConfig(null);
    setSelected(null);
    setStatus("loading");
    requestAnimationFrame(() => openButton.current?.focus());
  }
  if (!open)
    return (
      <div className="bd-scene-entry">
        <p className="bd-eyebrow">Site 17 / reconstrução espacial</p>
        <p>
          Uma visita complementar aos espaços documentados. A investigação pode
          ser concluída sem abrir esta reconstrução.
        </p>
        <button
          ref={openButton}
          className="bd-button"
          onClick={() => {
            setStatus("loading");
            setOpen(true);
          }}
        >
          Abrir reconstrução 3D
        </button>
      </div>
    );
  const hotspot = config?.hotspots.find((h) => h.id === selected);
  return (
    <section
      className="bd-scene"
      aria-label="Reconstrução do Site 17"
      data-scene-status={status}
    >
      <div className="bd-scene-heading">
        <div>
          <p className="bd-eyebrow">Reconstrução interpretativa</p>
          <h3>Site 17</h3>
        </div>
        <button ref={closeButton} onClick={close}>
          Voltar ao registro
        </button>
      </div>
      <p className="bd-scene-status" role="status">
        {status === "loading"
          ? "Preparando a reconstrução… Você pode voltar ao registro a qualquer momento."
          : status === "failed"
            ? "A reconstrução não está disponível neste navegador agora. A investigação e o arquivo continuam disponíveis."
            : "Reconstrução pronta para explorar."}
      </p>
      {status === "ready" && (
        <div className="bd-scene-toolbar">
          <div
            role="group"
            aria-label="Modo de visualização"
            className="bd-scene-modes"
          >
            <button
              aria-pressed={mode === "INTERIOR"}
              onClick={() => runtime.current?.setMode("INTERIOR")}
            >
              Exploração interior
            </button>
            <button
              aria-pressed={mode === "ARCHIVE"}
              onClick={() => runtime.current?.setMode("ARCHIVE")}
            >
              Vista de Arquivo
            </button>
          </div>
          <label className="bd-scene-quality">
            Qualidade{" "}
            <select
              aria-label="Qualidade da reconstrução"
              value={quality}
              onChange={(e) => {
                if (isFidelity(e.target.value)) {
                  setQuality(e.target.value);
                  savedQuality.current = e.target.value;
                  runtime.current?.setQuality(e.target.value);
                }
              }}
            >
              <option value="LOW">Baixa</option>
              <option value="STANDARD">Padrão</option>
              <option value="HIGH">Alta</option>
            </select>
          </label>
          {mode === "INTERIOR" ? (
            <div
              className="bd-scene-stations"
              role="group"
              aria-label="Estações interiores"
            >
              <button
                aria-label="Estação anterior"
                onClick={() => {
                  const all = config?.interior?.stations || [];
                  const i = all.findIndex((s) => s.id === station);
                  if (all.length)
                    runtime.current?.setStation(
                      all[(i + all.length - 1) % all.length].id,
                    );
                }}
              >
                ←
              </button>
              <label>
                <span className="bd-sr-only">Estação atual</span>
                <select
                  aria-label="Estação interior"
                  value={station}
                  onChange={(e) => runtime.current?.setStation(e.target.value)}
                >
                  {config?.interior?.stations.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                aria-label="Próxima estação"
                onClick={() => {
                  const all = config?.interior?.stations || [];
                  const i = all.findIndex((s) => s.id === station);
                  if (all.length)
                    runtime.current?.setStation(all[(i + 1) % all.length].id);
                }}
              >
                →
              </button>
              <button
                onClick={() => runtime.current?.interact({ type: "reset" })}
              >
                Restaurar vista
              </button>
            </div>
          ) : (
            <div
              className="bd-scene-controls"
              role="group"
              aria-label="Vistas e câmera"
            >
              {config?.views.map((v) => (
                <button
                  key={v.id}
                  onClick={() =>
                    runtime.current?.interact({ type: "view", id: v.id })
                  }
                >
                  {v.label}
                </button>
              ))}
              <button
                aria-label="Aproximar vista"
                onClick={() =>
                  runtime.current?.interact({ type: "zoom", factor: 0.85 })
                }
              >
                +
              </button>
              <button
                aria-label="Afastar vista"
                onClick={() =>
                  runtime.current?.interact({ type: "zoom", factor: 1.18 })
                }
              >
                −
              </button>
              <button
                onClick={() => runtime.current?.interact({ type: "reset" })}
              >
                Restaurar vista
              </button>
            </div>
          )}
        </div>
      )}
      {status === "ready" && mode === "INTERIOR" && (
        <p className="bd-scene-context" aria-live="polite">
          {
            config?.interior?.stations.find((s) => s.id === station)
              ?.description
          }
        </p>
      )}
      <div className="bd-scene-frame" hidden={status === "failed"}>
        <canvas
          ref={canvas}
          tabIndex={status === "ready" ? 0 : -1}
          aria-label={
            mode === "INTERIOR"
              ? "Exploração interior do Site 17. Arraste ou use setas para olhar; zero restaura. Troque de estação pelos controles."
              : "Vista tridimensional do Site 17. Setas giram; Shift e setas deslocam; mais e menos aproximam; zero restaura."
          }
          onKeyDown={(e) => {
            const command = keyInteraction(e.key, e.shiftKey);
            if (command) {
              e.preventDefault();
              runtime.current?.interact(command);
            }
          }}
        />
        {status === "loading" && (
          <div className="bd-scene-loading" aria-hidden="true">
            <span>SITE 17</span>
            <p>Reunindo os espaços do registro de campo</p>
          </div>
        )}
        {status === "ready" && (
          <span className="bd-scene-legend">
            {mode === "INTERIOR"
              ? "Exploração interior · cobertura e superfícies interpretativas"
              : "Vista em corte · superfícies interpretativas"}
          </span>
        )}
      </div>
      {status === "failed" && (
        <button
          onClick={() => {
            setStatus("loading");
            setAttempt((n) => n + 1);
          }}
        >
          Tentar abrir novamente
        </button>
      )}
      {status === "ready" && (
        <details className="bd-scene-help">
          <summary>Como explorar</summary>
          <p>
            {mode === "INTERIOR"
              ? "Arraste ou use as setas para olhar ao redor. Troque de estação pelos controles; 0 restaura a direção. A câmera permanece em pontos internos fixos."
              : "Arraste para girar. Roda ou dois dedos aproximam; botão direito ou Shift e setas deslocam; 0 restaura."}{" "}
            Escape fecha o registro. A investigação pode ser concluída sem o 3D.
          </p>
        </details>
      )}
      {config && (
        <>
          <div className="bd-scene-text">
            <h4>Explorar os registros</h4>
            <p>
              Alternativa textual à vista 3D. Os mesmos registros estão
              disponíveis por teclado e toque.
            </p>
            <div className="bd-scene-hotspots">
              {config.hotspots.map((h) => (
                <button
                  key={h.id}
                  aria-pressed={selected === h.id}
                  onClick={() => {
                    setSelected(h.id);
                    if (observing)
                      void observeScene(
                        expeditionId,
                        "3D_HOTSPOT_OPENED",
                        crypto.randomUUID(),
                        h.id,
                      );
                    runtime.current?.interact({ type: "activate", id: h.id });
                  }}
                >
                  {h.label}
                </button>
              ))}
            </div>
            {hotspot && (
              <article className="bd-scene-hotspot" aria-live="polite">
                <h4>{hotspot.label}</h4>
                <p>{hotspot.description}</p>
                <p className="bd-caption">
                  Referência física: {hotspot.reference}
                </p>
                {hotspot.relatedArchiveEntry && (
                  <a
                    href={bdHref(
                      "archive",
                      expeditionId.toLowerCase(),
                      "record",
                      hotspot.relatedArchiveEntry,
                    )}
                  >
                    Consultar registro relacionado
                  </a>
                )}
              </article>
            )}
          </div>
          <details className="bd-scene-about">
            <summary>Sobre esta reconstrução</summary>
            <p>{config.interior?.disclosure || config.disclosure}</p>
          </details>
        </>
      )}
    </section>
  );
}
