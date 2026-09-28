import type { Cal01FormState, Cal01Mode } from "./types";

export type Cal01InputSemantic =
  "horizontal" | "vertical" | "inclined" | "percent" | "angle" | "ratio";

export const cal01Modes: readonly {
  first: Cal01InputSemantic;
  id: Cal01Mode;
  label: string;
  second: Cal01InputSemantic;
}[] = [
  {
    first: "horizontal",
    id: "horizontal-vertical",
    label: "Horizontal (H) + desnível (V)",
    second: "vertical",
  },
  {
    first: "horizontal",
    id: "horizontal-percent",
    label: "Horizontal (H) + inclinação (%)",
    second: "percent",
  },
  {
    first: "horizontal",
    id: "horizontal-angle",
    label: "Horizontal (H) + ângulo (°)",
    second: "angle",
  },
  {
    first: "horizontal",
    id: "horizontal-ratio",
    label: "Horizontal (H) + razão (1:n)",
    second: "ratio",
  },
  {
    first: "inclined",
    id: "inclined-angle",
    label: "Comprimento inclinado (L) + ângulo (°)",
    second: "angle",
  },
  {
    first: "inclined",
    id: "inclined-vertical",
    label: "Comprimento inclinado (L) + desnível (V)",
    second: "vertical",
  },
];

export const defaultCal01State: Cal01FormState = {
  direction: "up",
  firstValue: "",
  mode: "horizontal-vertical",
  precision: 2,
  secondValue: "",
  unit: "m",
};

export function getCal01Mode(id: string) {
  return cal01Modes.find((mode) => mode.id === id);
}

export function stateForCal01Mode(
  mode: string,
  current: Cal01FormState,
): Cal01FormState {
  return getCal01Mode(mode)
    ? { ...current, firstValue: "", mode, secondValue: "" }
    : current;
}

export const cal01SemanticLabels: Readonly<Record<Cal01InputSemantic, string>> =
  {
    angle: "Ângulo θ em relação à horizontal (°)",
    horizontal: "Projeção horizontal H",
    inclined: "Comprimento inclinado L",
    percent: "Inclinação i (%)",
    ratio: "Razão horizontal n em 1:n",
    vertical: "Desnível V (positivo sobe; negativo desce)",
  };
