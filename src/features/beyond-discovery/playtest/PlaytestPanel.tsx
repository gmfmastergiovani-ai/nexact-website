"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useTransition,
} from "react";
import { playtestAction } from "./actions";
import type { PlaytestStatus, ReviewInput } from "./model";
export const PlaytestContext = createContext(false);
export const usePlaytestEnabled = () => useContext(PlaytestContext);
export function PlaytestPanel({
  expeditionId,
  checkpointId,
  authorityKey,
}: {
  expeditionId: string;
  checkpointId?: string;
  authorityKey: string;
}) {
  const [status, setStatus] = useState<PlaytestStatus>({ enabled: true });
  const [pending, startTransition] = useTransition();
  const [review, setReview] = useState<ReviewInput>({
    moderatorIntervention: "NO_INTERVENTION",
    notes: "",
  });
  // Discrete page/authority updates only; no heartbeat or background timer.
  useEffect(() => {
    if (!authorityKey) return;
    let alive = true;
    void playtestAction(expeditionId, "status", undefined, checkpointId).then(
      (s) => {
        if (alive) setStatus(s);
      },
    );
    return () => {
      alive = false;
    };
  }, [expeditionId, checkpointId, authorityKey]);
  if (!status.enabled) return null;
  return (
    <section
      className="bd-playtest"
      aria-label="Observação autorizada de playtest"
    >
      <p className="bd-eyebrow">PLAYTEST AUTORIZADO · OBSERVAÇÃO OPCIONAL</p>
      <p>
        Registra horários, tentativas aceitas ou rejeitadas e pistas utilizadas.
        Não registra sua resposta digitada. Sem observação de mouse ou tela.
      </p>
      {!status.state ? (
        <button
          className="bd-text-button"
          disabled={pending || !authorityKey}
          onClick={() =>
            startTransition(async () =>
              setStatus(
                await playtestAction(
                  expeditionId,
                  "start",
                  undefined,
                  checkpointId,
                ),
              ),
            )
          }
        >
          Iniciar observação deste playtest
        </button>
      ) : (
        <>
          <p role="status">
            {status.label} ·{" "}
            {status.state === "ACTIVE"
              ? "Observação ativa"
              : status.state === "COMPLETED"
                ? "Observação concluída"
                : "Observação encerrada sem conclusão"}
          </p>
          <details>
            <summary>Encerramento pelo moderador</summary>
            <label htmlFor="bd-intervention">
              Intervenção durante a sessão
            </label>
            <select
              id="bd-intervention"
              value={review.moderatorIntervention}
              onChange={(e) =>
                setReview({
                  ...review,
                  moderatorIntervention: e.target
                    .value as ReviewInput["moderatorIntervention"],
                })
              }
            >
              <option value="NO_INTERVENTION">Sem intervenção</option>
              <option value="LIGHT_CLARIFICATION">Esclarecimento leve</option>
              <option value="DIRECT_ASSISTANCE">Assistência direta</option>
            </select>
            <label htmlFor="bd-playtest-notes">
              Notas opcionais do moderador (sem dados pessoais ou respostas)
            </label>
            <textarea
              id="bd-playtest-notes"
              maxLength={2000}
              value={review.notes}
              onChange={(e) => setReview({ ...review, notes: e.target.value })}
            />
            <p>
              Encerrar antes de concluir D40 registra abandono. Esta ação não
              altera progresso ou licença. Gates físicos são registrados
              separadamente pelo moderador.
            </p>
            <button
              className="bd-text-button"
              disabled={pending}
              onClick={() =>
                startTransition(async () =>
                  setStatus(
                    await playtestAction(expeditionId, "finish", review),
                  ),
                )
              }
            >
              Salvar revisão e encerrar observação
            </button>
          </details>
        </>
      )}
      {status.state && status.state !== "ACTIVE" && (
        <button
          className="bd-text-button"
          disabled={pending}
          onClick={() =>
            startTransition(async () =>
              setStatus(
                await playtestAction(
                  expeditionId,
                  "start",
                  undefined,
                  checkpointId,
                ),
              ),
            )
          }
        >
          Observar nova investigação após reinício
        </button>
      )}
      {status.message && <p role="status">{status.message}</p>}
    </section>
  );
}
