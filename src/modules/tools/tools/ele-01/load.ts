import type { Ele01CalculationEngine } from "./calculation-engine";
import type { Ele01ConversionEngine } from "./conversion-engine";

export async function loadEle01CalculationEngine(): Promise<Ele01CalculationEngine> {
  return (await import("./calculation-engine")).ele01CalculationEngine;
}

export async function loadEle01ConversionEngine(): Promise<Ele01ConversionEngine> {
  return (await import("./conversion-engine")).ele01ConversionEngine;
}
