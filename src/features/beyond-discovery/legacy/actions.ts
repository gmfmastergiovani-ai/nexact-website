"use server";
import { getExpedition } from "./registry";
// P0 FIXTURE — NOT CANONICAL GAME CONTENT.
// Answer and hint payloads remain in this server-action module.
const fixtures: Record<
  string,
  Record<string, { answer: string; hints: string[] }>
> = {
  "BD-101": {
    "01": {
      answer: "CAMPO-42",
      hints: [
        "Observe a identificação do cartão de demonstração. Nesta versão, avance pelas dicas para conhecer o código fictício.",
        "Relacione a palavra CAMPO com o número quarenta e dois. O código usa um separador.",
        "Neste teste, digite CAMPO-42. Essa resposta é fictícia e não pertence ao BD-101.",
      ],
    },
  },
};
export async function validateCheckpoint(
  expeditionId: string,
  checkpointId: string,
  answer: string,
) {
  const expedition =
    typeof expeditionId === "string" ? getExpedition(expeditionId) : undefined;
  const fixture =
    expedition && Object.hasOwn(fixtures[expedition.id] ?? {}, checkpointId)
      ? fixtures[expedition!.id][checkpointId]
      : undefined;
  if (!fixture || typeof answer !== "string" || answer.length > 100)
    return {
      state: "invalid" as const,
      message: "Checkpoint ou resposta inválidos.",
    };
  if (answer.trim().toUpperCase() !== fixture.answer)
    return {
      state: "incorrect" as const,
      message: "Ainda não corresponde. Confira o cartão e tente novamente.",
    };
  return {
    state: "correct" as const,
    message: expedition!.checkpoints.find((entry) => entry.id === checkpointId)!
      .success,
  };
}
export async function revealHint(
  expeditionId: string,
  checkpointId: string,
  level: number,
) {
  const expedition =
    typeof expeditionId === "string" ? getExpedition(expeditionId) : undefined;
  if (!Number.isInteger(level) || level < 1 || level > 3 || !expedition)
    return null;
  if (!Object.hasOwn(fixtures[expedition.id] ?? {}, checkpointId)) return null;
  return fixtures[expedition.id][checkpointId].hints[level - 1] ?? null;
}
