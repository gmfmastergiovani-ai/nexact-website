import { NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2 } from "../../integrations/electrical/conductor-sections";
import type { Ele03FormState } from "./types";

export const ELE03_COMMON_SECTIONS = NXT_COMMERCIAL_CONDUCTOR_SECTIONS_MM2.map(
  (section) => String(section).replace(".", ","),
);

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
