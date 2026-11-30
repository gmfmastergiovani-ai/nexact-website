"use server";
import { getExpedition } from "@/features/beyond-discovery/registry";
import { parseProgress, permits } from "@/features/beyond-discovery/progress";
// Server-only action implementation. No solution/hint payload is exported through the catalogue.
function normalized(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
}
function correct(id: string, value: string) {
  if (id === "01") {
    const s = value.trim().toLowerCase();
    if (!/^\d{1,2}(?:[.,]\d{1,8})?\s*(?:m|metros?)?$/.test(s)) return false;
    const n = Number(s.replace(/\s*(?:m|metros?)$/, "").replace(",", "."));
    return Number.isFinite(n) && n >= 1.35 && n <= 1.45;
  }
  if (id === "02") return /^h\s*-?\s*3$/i.test(value.trim());
  if (id === "03") {
    const s = normalized(value);
    const aliases = [
      "convergencia",
      "convergencia das referencias",
      "convergencia de referencias",
      "convergencia de referencias independentes",
      "convergencia das referencias independentes",
      "convergencia para um mesmo ponto",
      "convergencia para o mesmo ponto",
      "referencias independentes convergindo para o mesmo ponto",
      "referencias independentes convergindo para um mesmo ponto",
      "referencias independentes convergem para o mesmo ponto",
      "referencias independentes convergem para um mesmo ponto",
      "as referencias independentes convergem para o mesmo ponto",
      "as referencias independentes convergem para um mesmo ponto",
      "referencias independentes apontam para o mesmo ponto",
      "referencias independentes apontam para um mesmo ponto",
      "as referencias independentes apontam para um mesmo ponto",
      "as referencias independentes apontam para o mesmo ponto",
      "referencias independentes convergem para a mesma relacao",
      "referencias independentes convergem para uma mesma relacao",
      "referencias independentes se encontram no mesmo ponto",
      "encontro de referencias independentes em um mesmo ponto",
      "encontro de referencias independentes no mesmo ponto",
    ];
    return aliases.includes(s);
  }
  return false;
}
const hints: Record<string, string[]> = {
  "01": [
    "Comece pela indicação da parede oeste. Identifique quais referências ligam os dois documentos.",
    "Use o eixo comum e leia a nota de redução. A comparação é com a face externa, incluindo as seções de alvenaria.",
    "Some a amarração, a distância do eixo à face lateral, a divisória, a largura da câmara lateral e a parede externa. Subtraia essa soma do registro da face externa.",
  ],
  "02": [
    "Retorne aos materiais físicos indicados para esta etapa. Confira suas referências antes de sobrepor as folhas.",
    "Use os registros em conjunto com a transparência física. Respeite as marcas de alinhamento impressas.",
    "Mantenha a sobreposição nas referências indicadas e leia a identificação apontada pelo conjunto. Envie essa identificação, não uma medida.",
  ],
  "03": [
    "Compare as referências dos documentos finais. Procure uma propriedade compartilhada, além de objetos isolados.",
    "Pense no que acontece quando referências independentes são consideradas em conjunto.",
    "Descreva a relação pela qual referências independentes chegam ao mesmo ponto ou à mesma relação. Um nome de objeto isolado não explica a regra.",
  ],
};
export async function validateCheckpoint(
  expeditionId: string,
  checkpointId: string,
  answer: string,
  rawProgress: string | null = null,
) {
  const e = getExpedition(expeditionId);
  const c = e?.checkpoints.find((c) => c.id === checkpointId);
  if (
    !e ||
    !c ||
    typeof answer !== "string" ||
    answer.length > 200 ||
    (rawProgress !== null &&
      (typeof rawProgress !== "string" || rawProgress.length > 15000))
  )
    return {
      state: "invalid" as const,
      message: "Registro inválido. Confira a expedição e tente novamente.",
    };
  const p = parseProgress(rawProgress, e);
  if (!permits(c.unlockRule, p))
    return {
      state: "locked" as const,
      message: "Continue a investigação física para acessar esta verificação.",
    };
  if (!correct(c.id, answer))
    return {
      state: "incorrect" as const,
      message:
        "Os registros ainda não se alinham. Confira os materiais e tente novamente.",
    };
  return {
    state: "correct" as const,
    message:
      "CHECKPOINT VERIFIED — Progresso atualizado. Continue sua investigação física.",
  };
}
export async function revealHint(
  expeditionId: string,
  checkpointId: string,
  level: number,
  rawProgress: string | null = null,
) {
  const e = getExpedition(expeditionId),
    c = e?.checkpoints.find((c) => c.id === checkpointId);
  if (
    !e ||
    !c ||
    !Number.isInteger(level) ||
    level < 1 ||
    level > 3 ||
    (rawProgress !== null &&
      (typeof rawProgress !== "string" || rawProgress.length > 15000))
  )
    return null;
  const p = parseProgress(rawProgress, e);
  if (!permits(c.unlockRule, p) || level > (p.hints[c.id]?.length ?? 0) + 1)
    return null;
  return hints[c.id]?.[level - 1] ?? null;
}
