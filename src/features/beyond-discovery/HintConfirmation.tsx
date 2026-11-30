"use client";
import { useEffect, useRef } from "react";
export function HintConfirmation({
  busy,
  onConfirm,
  onCancel,
}: {
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="bd-hint-dialog"
      aria-labelledby="bd-hint-confirm-title"
      aria-describedby="bd-hint-confirm-copy"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <p id="bd-hint-confirm-title" className="bd-eyebrow">
        Confirmação da última pista
      </p>
      <p id="bd-hint-confirm-copy">
        Esta pista é bastante direta. Deseja continuar?
      </p>
      <button className="bd-button" disabled={busy} onClick={onConfirm}>
        Sim, revelar Hint 3
      </button>
      <button className="bd-text-button" disabled={busy} onClick={onCancel}>
        Voltar à investigação
      </button>
    </dialog>
  );
}
