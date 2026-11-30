"use client";
import Link from "next/link";
import { ExpeditionProgress } from "./ExpeditionProgress";
import { FieldArchive } from "./FieldArchive";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { FormEvent } from "react";
import { revealHint, validateCheckpoint } from "./actions";
import type { CheckpointState, Expedition } from "./model";
import {
  completeCheckpoint,
  emptyProgress,
  isUnlocked,
  parseProgress,
  storageKey,
} from "./progress";
import type { Progress } from "./progress";
import { checkpointPath, expeditionPath } from "./registry";

const subscribe = (listener: () => void) => {
  window.addEventListener("storage", listener);
  window.addEventListener("bd-progress", listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener("bd-progress", listener);
  };
};
const serverSnapshot = () => null;

export function Experience({
  expedition,
  checkpointId,
}: {
  expedition: Expedition;
  checkpointId?: string;
}) {
  const key = storageKey(expedition.id);
  const read = useCallback(() => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);
  const raw = useSyncExternalStore(subscribe, read, serverSnapshot);
  const stored = useMemo(
    () => parseProgress(raw, expedition),
    [raw, expedition],
  );
  const [volatileProgress, setVolatileProgress] = useState<Progress | null>(
    null,
  );
  const progress = volatileProgress ?? stored;
  const [notice, setNotice] = useState("");
  const [state, setState] = useState<CheckpointState>("idle");
  const [message, setMessage] = useState("");
  const [answer, setAnswer] = useState("");
  const [hintBusy, setHintBusy] = useState(false);
  const [confirmHint, setConfirmHint] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const generation = useRef(0);
  const resetButton = useRef<HTMLButtonElement>(null);
  const hintButton = useRef<HTMLButtonElement>(null);
  const hintRegion = useRef<HTMLDivElement>(null);
  const checkpoint = expedition.checkpoints.find(
    (entry) => entry.id === checkpointId,
  );
  const done = checkpoint ? isUnlocked(checkpoint.id, progress) : false;
  const hints = checkpoint ? (progress.hints[checkpoint.id] ?? []) : [];
  const busy = hintBusy || state === "validating";

  function save(next: Progress) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setVolatileProgress(null);
      window.dispatchEvent(new Event("bd-progress"));
    } catch {
      setVolatileProgress(next);
      setNotice(
        "O navegador não permitiu salvar. Seu progresso ficará apenas nesta tela; mantenha-a aberta.",
      );
    }
  }
  async function validate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!checkpoint || busy) return;
    const requestGeneration = generation.current;
    setState("validating");
    setMessage("Conferindo seu registro…");
    try {
      const result = await validateCheckpoint(
        expedition.id,
        checkpoint.id,
        answer,
      );
      if (requestGeneration !== generation.current) return;
      setMessage(result.message);
      if (result.state === "correct") {
        save(completeCheckpoint(progress, checkpoint.id));
        setState("correct");
      } else setState("incorrect");
    } catch {
      if (requestGeneration !== generation.current) return;
      setState("idle");
      setMessage(
        "Não foi possível conectar. Confira sua conexão e tente novamente. Seu progresso foi mantido.",
      );
    }
  }
  async function nextHint() {
    if (!checkpoint || busy || hints.length >= 3) return;
    if (hints.length === 2 && !confirmHint) {
      setConfirmHint(true);
      return;
    }
    const requestGeneration = generation.current;
    setHintBusy(true);
    try {
      const text = await revealHint(
        expedition.id,
        checkpoint.id,
        hints.length + 1,
      );
      if (requestGeneration !== generation.current) return;
      if (!text) throw new Error("Unavailable hint");
      save({
        ...progress,
        hints: { ...progress.hints, [checkpoint.id]: [...hints, text] },
      });
      setConfirmHint(false);
      requestAnimationFrame(() => hintRegion.current?.focus());
    } catch {
      if (requestGeneration === generation.current)
        setMessage(
          "Não foi possível carregar a pista. Confira sua conexão e tente novamente.",
        );
    } finally {
      if (requestGeneration === generation.current) setHintBusy(false);
    }
  }
  function reset() {
    generation.current += 1;
    try {
      localStorage.removeItem(key);
      setVolatileProgress(null);
      window.dispatchEvent(new Event("bd-progress"));
    } catch {
      setVolatileProgress(emptyProgress());
      setNotice(
        "O navegador impediu o acesso ao armazenamento. A tela foi reiniciada, mas o registro salvo pode permanecer.",
      );
    }
    setState("idle");
    setMessage("Progresso da expedição reiniciado.");
    setAnswer("");
    setConfirmReset(false);
    setConfirmHint(false);
    setHintBusy(false);
    resetButton.current?.focus();
  }
  return (
    <div className="bd-workspace">
      <p className="bd-fixture">
        DEMONSTRAÇÃO P0 · Conteúdo fictício, sem spoilers do jogo.
      </p>
      {notice && (
        <p role="alert" className="bd-notice">
          {notice}
        </p>
      )}
      <section className="bd-expedition-status" aria-label="Expedition status">
        <div>
          <span className="bd-eyebrow">Expedition status</span>
          <strong>
            {progress.completed.length
              ? "Registro verificado"
              : "Pronto para explorar"}
          </strong>
        </div>
        <p>
          {progress.completed.length} / {expedition.checkpoints.length}{" "}
          checkpoint de demonstração
        </p>
        <span className="bd-status">P0 / DEVELOPMENT</span>
      </section>
      <nav className="bd-shell-nav" aria-label="Áreas da expedição">
        <a href="#bd-checkpoints">Checkpoints</a>
        <a href="#bd-field">Field archive</a>
        <a href="#bd-media">Media</a>
        <Link
          href={
            checkpoint
              ? "#bd-hints"
              : checkpointPath(expedition.id, "01") + "#bd-hints"
          }
        >
          Hints
        </Link>
        <a href="#bd-progress">Progress</a>
        <a href="#bd-reset">Reset</a>
      </nav>
      {!checkpoint && (
        <ExpeditionProgress expedition={expedition} progress={progress} />
      )}
      <div className="bd-work-grid">
        <section className="bd-panel" id="bd-checkpoints">
          <p className="bd-eyebrow">
            {checkpoint ? `Checkpoint ${checkpoint.id}` : "Checkpoints"}
          </p>
          <h2>{checkpoint?.title ?? "Sua expedição, no seu ritmo."}</h2>
          {checkpoint ? (
            <>
              <p>
                {checkpoint.prompt} Use as pistas para descobrir o código
                fictício deste teste.
              </p>
              {done ? (
                <div className="bd-success">
                  <p role="status">
                    {state === "correct"
                      ? message
                      : "CHECKPOINT VERIFIED — Registro retomado."}
                  </p>
                  <button
                    className="bd-button"
                    onClick={() => {
                      setState("unlocked");
                      document.getElementById("bd-unlocked")?.focus();
                    }}
                  >
                    Ver conteúdo desbloqueado ↓
                  </button>
                </div>
              ) : (
                <form onSubmit={validate}>
                  <label htmlFor="bd-answer">Código de demonstração</label>
                  <input
                    id="bd-answer"
                    value={answer}
                    onChange={(event) => setAnswer(event.target.value)}
                    maxLength={100}
                    required
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    aria-describedby="bd-result"
                    aria-invalid={state === "incorrect"}
                    disabled={busy}
                  />
                  <button
                    className="bd-button"
                    type="submit"
                    disabled={busy || !answer.trim()}
                  >
                    {state === "validating"
                      ? "Validando…"
                      : "Validar registro →"}
                  </button>
                </form>
              )}
              <p
                id="bd-result"
                role="status"
                className={state === "incorrect" ? "bd-notice" : ""}
              >
                {!done && message}
              </p>
              <div
                className="bd-hints"
                id="bd-hints"
                ref={hintRegion}
                tabIndex={-1}
              >
                <p className="bd-eyebrow">Apoio à exploração</p>
                <h3>Uma pista de cada vez.</h3>
                <p>Peça ajuda quando fizer sentido. Não há penalidade.</p>
                <div className="bd-guidance" aria-label="Progresso das pistas">
                  {[1, 2, 3].map((number) => (
                    <span key={number} data-revealed={hints.length >= number}>
                      Field guidance 0{number}
                      <b>{hints.length >= number ? "Revelada" : "Reservada"}</b>
                    </span>
                  ))}
                </div>
                <ol aria-live="polite">
                  {hints.map((hint, index) => (
                    <li key={index}>
                      <strong>
                        HINT {index + 1} —{" "}
                        {["ORIENTATION", "RELATION", "PARTIAL SOLUTION"][index]}
                      </strong>
                      <p>{hint}</p>
                    </li>
                  ))}
                </ol>
                {hints.length < 3 && !confirmHint && (
                  <button
                    ref={hintButton}
                    className="bd-button bd-secondary"
                    disabled={busy}
                    onClick={nextHint}
                  >
                    {hintBusy
                      ? "Carregando pista…"
                      : [
                          "Preciso de uma pista",
                          "Preciso de mais ajuda",
                          "Mostrar última pista",
                        ][hints.length]}
                  </button>
                )}
                {confirmHint && (
                  <div
                    className="bd-confirm"
                    role="group"
                    aria-label="Confirmação da última pista"
                  >
                    <p>
                      A última pista apresenta parte substancial da resposta.
                      Deseja continuar?
                    </p>
                    <button
                      className="bd-button"
                      disabled={busy}
                      onClick={nextHint}
                    >
                      Sim, revelar Hint 3
                    </button>
                    <button
                      className="bd-text-button"
                      disabled={busy}
                      onClick={() => {
                        setConfirmHint(false);
                        requestAnimationFrame(() =>
                          hintButton.current?.focus(),
                        );
                      }}
                    >
                      Voltar à investigação
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <p>
                Use o arquivo digital apenas quando seus materiais pedirem. Seus
                registros ficam neste navegador, sem conta.
              </p>
              <p className="bd-progress">
                {progress.completed.length} / {expedition.checkpoints.length}{" "}
                checkpoints verificados
              </p>
              <nav aria-label="Checkpoints">
                {expedition.checkpoints.map((entry) => (
                  <Link
                    className="bd-checkpoint-link"
                    key={entry.id}
                    href={checkpointPath(expedition.id, entry.id)}
                  >
                    <span>
                      CHECKPOINT {entry.id}
                      <strong>{entry.title}</strong>
                    </span>
                    <span>
                      {isUnlocked(entry.id, progress)
                        ? "Verificado ✓"
                        : "Acessar →"}
                    </span>
                  </Link>
                ))}
              </nav>
            </>
          )}
        </section>
        <aside className="bd-side-note">
          <p className="bd-eyebrow">Nota de campo / 001</p>
          <h2>A mesa continua sendo o centro.</h2>
          <p>
            Observe os documentos. Compare detalhes. Converse com sua equipe.
          </p>
          <ol className="bd-table-steps">
            <li>Analise os materiais físicos.</li>
            <li>Encontre uma descoberta.</li>
            <li>Valide no Expedition Archive.</li>
            <li>Desbloqueie o próximo passo.</li>
            <li>Volte aos documentos.</li>
          </ol>
          <span className="bd-stamp">PHYSICAL FIRST</span>
          {checkpoint && (
            <Link href={expeditionPath(expedition.id)}>
              ← Voltar à expedição
            </Link>
          )}
        </aside>
      </div>
      {checkpoint && (
        <ExpeditionProgress expedition={expedition} progress={progress} />
      )}
      <section
        id="bd-unlocked"
        className="bd-panel bd-content"
        tabIndex={-1}
        aria-labelledby="bd-content-title"
      >
        <p className="bd-eyebrow">Arquivo complementar</p>
        <h2 id="bd-content-title">Registros & descobertas</h2>
        <FieldArchive expedition={expedition} progress={progress} />
        <h3>Conclusão da demonstração</h3>
        {expedition.endings.some((ending) =>
          isUnlocked(ending.unlockAfter, progress),
        ) ? (
          <>
            <p>Experimente uma escolha. Nenhum final canônico será exibido.</p>
            <div className="bd-actions">
              {expedition.endings
                .filter((ending) => isUnlocked(ending.unlockAfter, progress))
                .map((ending) => (
                  <button
                    key={ending.id}
                    className="bd-button bd-secondary"
                    aria-pressed={progress.ending === ending.id}
                    onClick={() => save({ ...progress, ending: ending.id })}
                  >
                    {ending.title}
                  </button>
                ))}
            </div>
            <p role="status">
              {
                expedition.endings.find(
                  (ending) => ending.id === progress.ending,
                )?.content
              }
            </p>
          </>
        ) : (
          <p>As escolhas ficam disponíveis após o checkpoint final.</p>
        )}
      </section>
      <section className="bd-reset" id="bd-reset">
        <p>
          Progresso salvo somente neste navegador. Reinicie para um novo
          playtest.
        </p>
        <button
          ref={resetButton}
          className="bd-text-button"
          onClick={() => setConfirmReset(true)}
        >
          Reiniciar progresso da expedição
        </button>
        {confirmReset && (
          <div className="bd-confirm" role="group" aria-label="Confirmar reset">
            <p>
              Apagar checkpoints, pistas e escolha de final desta expedição
              neste dispositivo?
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
    </div>
  );
}
