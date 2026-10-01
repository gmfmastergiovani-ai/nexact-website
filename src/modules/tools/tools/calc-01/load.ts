import type { Calc01Engine } from "./engine";

export async function loadCalc01Engine(): Promise<Calc01Engine> {
  return (await import("./engine")).evaluateCalculatorExpression;
}
