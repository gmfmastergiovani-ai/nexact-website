import type { Ele04FormState } from "./types";

export const defaultEle04State: Ele04FormState = {
  activePower: { unitId: "kw", value: "3,3" },
  current: { unitId: "a", value: "16" },
  currentSource: "direct",
  length: { unitId: "m", value: "30" },
  manualSectionSquareMillimetres: "",
  material: "copper",
  maximumVoltageDropPercent: "3",
  minimumSectionSquareMillimetres: "",
  powerFactor: "0,9",
  precision: 3,
  system: "single-phase",
  temperatureCelsius: "20",
  voltage: { unitId: "v", value: "230" },
};

export function freshDefaultEle04State(): Ele04FormState {
  return {
    ...defaultEle04State,
    activePower: { ...defaultEle04State.activePower },
    current: { ...defaultEle04State.current },
    length: { ...defaultEle04State.length },
    voltage: { ...defaultEle04State.voltage },
  };
}
