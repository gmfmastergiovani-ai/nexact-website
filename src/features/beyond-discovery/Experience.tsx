"use client";
import { HintConfirmation } from "./HintConfirmation";
import { PlaytestContext, PlaytestPanel } from "./playtest/PlaytestPanel";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Expedition } from "./model";
import { checkpointState, permits, revealEntry, startStage } from "./progress";
import { useAuthority } from "./use-authority";
import { checkpointPath, expeditionPath } from "./registry";
import { ExpeditionProgress } from "./ExpeditionProgress";
import { FieldArchive } from "./FieldArchive";

export function Experience({
  expedition,
  checkpointId,
  playtest = false,
}: {
  expedition: Expedition;
  checkpointId?: string;
  playtest?: boolean;
}) {
  const { p, ready, notice, save, run, authorityKey } =
    useAuthority(expedition);
  const [answer, setAnswer] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [invalid, setInvalid] = useState(false),
    [confirmHint, setConfirmHint] = useState(false),
    [confirmReset, setConfirmReset] = useState(false),
    [confirmMilestone, setConfirmMilestone] = useState<string | null>(null);
  const requestedHintFocus = useRef(0);
  const generation = useRef(0),
    resetButton = useRef<HTMLButtonElement>(null),
    hintButton = useRef<HTMLButtonElement>(null),
    hintRegion = useRef<HTMLDivElement>(null),
    operation = useRef(false);
  const c = expedition.checkpoints.find((c) => c.id === checkpointId);
  const state = c ? checkpointState(expedition, p, c.id) : null,
    locked = state === "LOCKED",
    done = state === "COMPLETED";
  const hints = c ? (p.hints[c.id] ?? []) : [];
  useEffect(() => {
    if (
      requestedHintFocus.current &&
      hints.length >= requestedHintFocus.current &&
      !busy &&
      !confirmHint
    ) {
      requestedHintFocus.current = 0;
      hintRegion.current?.querySelector<HTMLElement>("li:last-child")?.focus();
    }
  }, [hints.length, busy, confirmHint]);
  function begin() {
    if (c) save(startStage(expedition, p, c.stage));
  }
  async function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || !c || locked || operation.current) return;
    operation.current = true;
    setBusy(true);
    setMessage("Conferindo seu registro…");
    const token = generation.current;
    try {
      const result = await run({ type: "checkpoint", id: c.id, answer });
      if (token !== generation.current) return;
      setMessage(
        result.status === "incorrect"
          ? "A resposta ainda não corresponde à conferência."
          : result.status === "ok"
            ? "CONFERÊNCIA VALIDADA"
            : result.message,
      );
      setInvalid(result.status !== "ok");
      if (result.status === "ok") {
        setAnswer("");
      }
    } catch {
      if (token === generation.current)
        setMessage(
          "Não foi possível conectar. Tente novamente; seu progresso foi mantido.",
        );
    } finally {
      if (token === generation.current) {
        operation.current = false;
        setBusy(false);
      }
    }
  }
  async function nextHint() {
    if (!ready || !c || locked || operation.current || hints.length >= 3)
      return;
    if (hints.length === 2 && !confirmHint) {
      setConfirmHint(true);
      return;
    }
    operation.current = true;
    requestedHintFocus.current = hints.length + 1;
    setBusy(true);
    const token = generation.current;
    try {
      const result = await run({
        type: "hint",
        id: c.id,
        level: hints.length + 1,
        confirmed: confirmHint,
      });
      if (token !== generation.current) return;
      if (result.status !== "ok") {
        setMessage(result.message);
        return;
      }
      setConfirmHint(false);
    } catch {
      if (token === generation.current)
        setMessage("Não foi possível carregar a pista. Tente novamente.");
    } finally {
      if (token === generation.current) {
        operation.current = false;
        setBusy(false);
      }
    }
  }
  async function reset() {
    generation.current++;
    operation.current = false;
    setBusy(false);
    const result = await run({ type: "reset", confirmed: true });
    if (result.status !== "ok") {
      setMessage(result.message);
      return;
    }
    operation.current = false;
    setBusy(false);
    setAnswer("");
    setMessage("Progresso da expedição reiniciado.");
    setInvalid(false);
    setConfirmReset(false);
    setConfirmHint(false);
    setConfirmMilestone(null);
    resetButton.current?.focus();
  }
  const next = expedition.checkpoints.find(
    (c) =>
      checkpointState(expedition, p, c.id) !== "LOCKED" &&
      !p.completed.includes(c.id),
  );
  const allDone = permits(expedition.completion, p);
  return (
    <PlaytestContext value={playtest}>
      <div className="bd-workspace" data-authority-ready={ready}>
        <p className="bd-fixture">EXPEDITION ARCHIVE · Physical first</p>
        {notice && (
          <p className="bd-notice" role="alert">
            {notice}
          </p>
        )}
        <section
          className="bd-expedition-status"
          aria-label="Expedition status"
        >
          <div>
            <span className="bd-eyebrow">Expedition status</span>
            <strong>
              {allDone
                ? "Expedição concluída"
                : p.completed.length
                  ? "Investigação em andamento"
                  : "Pronto para explorar"}
            </strong>
          </div>
          <p>
            {p.completed.length} / {expedition.checkpoints.length} verificações
            concluídas
          </p>
        </section>
        <nav className="bd-shell-nav" aria-label="Áreas da expedição">
          <a href="#bd-checkpoints">Checkpoints</a>
          <a href="#bd-field">Field archive</a>
          <a href="#bd-media">Media</a>
          <Link
            href={
              c && !locked
                ? "#bd-hints"
                : next
                  ? checkpointPath(expedition.id, next.id) + "#bd-hints"
                  : "#bd-checkpoints"
            }
          >
            Hints
          </Link>
          <a href="#bd-progress">Progress</a>
          <a href="#bd-reset">Reset</a>
        </nav>
        {!c && <ExpeditionProgress expedition={expedition} progress={p} />}
        <div className="bd-work-grid">
          <section id="bd-checkpoints" className="bd-panel">
            <p className="bd-eyebrow">
              {c ? "Checkpoint " + c.id : "Checkpoints"}
            </p>
            <h2>
              {c
                ? locked
                  ? "Verificação reservada"
                  : c.title
                : "Sua expedição, no seu ritmo."}
            </h2>
            {c ? (
              <>
                {locked ? (
                  <>
                    <p>
                      Continue a investigação física para acessar esta
                      verificação.
                    </p>
                    <Link
                      className="bd-button"
                      href={expeditionPath(expedition.id)}
                    >
                      Voltar à expedição
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="bd-eyebrow">{c.physicalReference}</p>
                    <p>{c.prompt}</p>
                    <p className="bd-system-guidance">
                      Use os documentos físicos e digite sua resposta. As pistas
                      são opcionais.
                    </p>
                    {done ? (
                      <div className="bd-success">
                        <p>CONFERÊNCIA VALIDADA — Registro retomado.</p>
                        <button
                          className="bd-button"
                          onClick={() =>
                            document.getElementById("bd-unlocked")?.focus()
                          }
                        >
                          Ver conteúdo desbloqueado ↓
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={validate}>
                        <label htmlFor="bd-answer">{c.label}</label>
                        <input
                          id="bd-answer"
                          value={answer}
                          onFocus={begin}
                          onChange={(e) => setAnswer(e.target.value)}
                          maxLength={200}
                          required
                          autoComplete="off"
                          spellCheck={false}
                          inputMode={c.id === "01" ? "decimal" : "text"}
                          aria-describedby="bd-result"
                          aria-invalid={invalid}
                          disabled={busy}
                        />
                        <button
                          className="bd-button"
                          disabled={!ready || busy || !answer.trim()}
                        >
                          {busy ? "Validando…" : "Validar descoberta →"}
                        </button>
                      </form>
                    )}
                    <div
                      className="bd-hints"
                      id="bd-hints"
                      ref={hintRegion}
                      tabIndex={-1}
                    >
                      <p className="bd-eyebrow">Apoio à exploração</p>
                      <h3>Precisa de uma pista?</h3>
                      <p>
                        Peça ajuda quando fizer sentido. A investigação continua
                        na mesa.
                      </p>
                      <ol aria-live="polite">
                        {hints.map((hint, i) => (
                          <li
                            key={i}
                            tabIndex={-1}
                            aria-label={"Pista " + (i + 1) + " de 3"}
                          >
                            <strong>PISTA {i + 1} DE 3</strong>
                            <p>{hint}</p>
                          </li>
                        ))}
                      </ol>
                      {hints.length < 3 && !confirmHint && !done && (
                        <button
                          ref={hintButton}
                          className="bd-button bd-secondary"
                          disabled={busy}
                          onClick={nextHint}
                        >
                          {
                            [
                              "Preciso de uma pista",
                              "Preciso de mais ajuda",
                              "Mostrar última pista",
                            ][hints.length]
                          }
                        </button>
                      )}
                      {confirmHint && (
                        <HintConfirmation
                          busy={busy}
                          onConfirm={nextHint}
                          onCancel={() => {
                            setConfirmHint(false);
                            requestAnimationFrame(() =>
                              hintButton.current?.focus(),
                            );
                          }}
                        />
                      )}
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                <p>
                  Use este arquivo quando os materiais físicos pedirem uma
                  verificação. Cada descoberta abre a próxima parte da
                  investigação.
                </p>
                <nav aria-label="Checkpoints">
                  {expedition.checkpoints.map((cp) => {
                    const s = checkpointState(expedition, p, cp.id);
                    return s === "LOCKED" ? (
                      <div
                        className="bd-checkpoint-link"
                        key={cp.id}
                        data-state={s}
                      >
                        <span>
                          CHECKPOINT {cp.id}
                          <strong>Verificação reservada</strong>
                        </span>
                        <span>LOCKED</span>
                      </div>
                    ) : (
                      <Link
                        className="bd-checkpoint-link"
                        key={cp.id}
                        href={checkpointPath(expedition.id, cp.id)}
                        data-state={s}
                      >
                        <span>
                          CHECKPOINT {cp.id}
                          <strong>{cp.title}</strong>
                        </span>
                        <span>
                          {s === "COMPLETED" ? "Verificado ✓" : "Acessar →"}
                        </span>
                      </Link>
                    );
                  })}
                </nav>
              </>
            )}
            <p
              id="bd-result"
              role="status"
              className={invalid ? "bd-notice" : ""}
            >
              {message}
            </p>
          </section>
          <aside className="bd-side-note">
            <p className="bd-eyebrow">Nota de campo</p>
            <h2>A mesa continua sendo o centro.</h2>
            <ol className="bd-table-steps">
              <li>Analise os materiais físicos.</li>
              <li>Encontre uma descoberta.</li>
              <li>Valide no Expedition Archive.</li>
              <li>Consulte a orientação desbloqueada.</li>
              <li>Volte aos documentos.</li>
            </ol>
            <span className="bd-stamp">PHYSICAL FIRST</span>
            {c && (
              <Link href={expeditionPath(expedition.id)}>
                ← Voltar à expedição
              </Link>
            )}
          </aside>
        </div>
        {c && <ExpeditionProgress expedition={expedition} progress={p} />}
        <section
          className="bd-panel bd-content"
          id="bd-unlocked"
          tabIndex={-1}
          aria-label="Conteúdo desbloqueado"
        >
          <FieldArchive
            authorityKey={authorityKey}
            expedition={expedition}
            progress={p}
            onReveal={(id) => save(revealEntry(expedition, p, id))}
          />
          <section
            className="bd-physical-next"
            aria-label="Próximo passo físico"
          >
            {expedition.milestones
              .filter(
                (m) => permits(m.unlockRule, p) && !p.milestones.includes(m.id),
              )
              .map((m) => (
                <div key={m.id}>
                  <h3>{m.label}</h3>
                  <p>{m.description}</p>
                  {confirmMilestone === m.id ? (
                    <div
                      role="group"
                      className="bd-confirm"
                      aria-label="Confirmar leitura física"
                    >
                      <p>Você concluiu a leitura dos materiais indicados?</p>
                      <button
                        className="bd-button"
                        onClick={async () => {
                          const result = await run({
                            type: "milestone",
                            id: m.id,
                          });
                          if (result.status !== "ok") {
                            setMessage(result.message);
                            return;
                          }
                          setConfirmMilestone(null);
                          setMessage(
                            "Leitura registrada. Consulte a próxima orientação disponível.",
                          );
                        }}
                      >
                        Sim, concluir leitura
                      </button>
                      <button
                        className="bd-text-button"
                        onClick={() => setConfirmMilestone(null)}
                      >
                        Continuar lendo
                      </button>
                    </div>
                  ) : (
                    <button
                      className="bd-button"
                      onClick={() => setConfirmMilestone(m.id)}
                    >
                      {m.label}
                    </button>
                  )}
                </div>
              ))}
            {allDone && (
              <p role="status">
                Expedição concluída. O encerramento documental termina em D40.
              </p>
            )}
          </section>
        </section>
        <section className="bd-reset" id="bd-reset">
          <p>
            Reiniciar limpa as verificações, leituras e pistas desta
            investigação. Sua licença permanece válida.
          </p>
          <button
            ref={resetButton}
            className="bd-text-button"
            onClick={() => setConfirmReset(true)}
          >
            Reiniciar progresso da expedição
          </button>
          {confirmReset && (
            <div
              className="bd-confirm"
              role="group"
              aria-label="Confirmar reset"
            >
              <p>
                Apagar verificações, leituras, registros revelados e pistas
                utilizadas nesta expedição?
              </p>
              <button className="bd-button" onClick={reset}>
                Sim, apagar progresso
              </button>
              <button
                className="bd-text-button"
                onClick={() => {
                  setConfirmReset(false);
                  resetButton.current?.focus();
                }}
              >
                Cancelar
              </button>
            </div>
          )}
        </section>
        {playtest && (
          <PlaytestPanel
            expeditionId={expedition.id}
            checkpointId={checkpointId}
            authorityKey={authorityKey}
          />
        )}
      </div>
    </PlaytestContext>
  );
}
