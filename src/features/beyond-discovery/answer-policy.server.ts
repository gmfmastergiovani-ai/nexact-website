import "server-only";
export const cp03Policy = {
  version: 1,
  approvedPhrases: [
    "convergencia",
    "relacoes diferentes encontram o mesmo ponto",
    "relacoes independentes convergem para o mesmo ponto",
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
  ],
  rejectedAmbiguousPhrases: [
    "direcao",
    "mapa",
    "caminho",
    "seta",
    "ponto",
    "cruzamento",
    "as linhas se cruzam",
  ],
  reason:
    "Somente equivalências explícitas; cruzamento sem referências independentes é ambíguo.",
};
function normalized(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[.!?]+$/g, "")
    .replace(/\s+/g, " ");
}
export function correct(id: string, value: string) {
  if (id === "01") {
    const s = value.trim().toLowerCase();
    if (!/^\d{1,2}(?:[.,]\d{1,8})?\s*(?:m|metros?)?$/.test(s)) return false;
    const n = Number(s.replace(/\s*(?:m|metros?)$/, "").replace(",", "."));
    return Number.isFinite(n) && n >= 1.35 && n <= 1.45;
  }
  if (id === "02") return /^h\s*-?\s*3$/i.test(value.trim());
  if (id === "03") {
    const s = normalized(value);
    const aliases = cp03Policy.approvedPhrases;
    return aliases.includes(s);
  }
  return false;
}
export { hint } from "./hints.server";
