import type { Ele03FormState } from "./types";

export const ELE03_COMMON_SECTIONS = [
  "0,5",
  "0,75",
  "1",
  "1,5",
  "2,5",
  "4",
  "6",
  "10",
  "16",
  "25",
  "35",
  "50",
  "70",
  "95",
  "120",
  "150",
  "185",
  "240",
] as const;

export const defaultEle03State: Ele03FormState = {
  activePower: { unitId: "kw", value: "3,3" },
  current: { unitId: "a", value: "16" },
  currentSource: "direct",
  length: { unitId: "m", value: "30" },
  material: "copper",
  powerFactor: "0,9",
  precision: 3,
  sectionSquareMillimetres: "2,5",
  system: "single-phase",
  temperatureCelsius: "20",
  voltage: { unitId: "v", value: "230" },
};

export function freshDefaultEle03State(): Ele03FormState {
  return {
    ...defaultEle03State,
    activePower: { ...defaultEle03State.activePower },
    current: { ...defaultEle03State.current },
    length: { ...defaultEle03State.length },
    voltage: { ...defaultEle03State.voltage },
  };
}
