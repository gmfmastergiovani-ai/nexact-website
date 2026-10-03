import type { Calc01Engine } from "./engine";
import type { Calc01RpnEngine } from "./rpn";

export async function loadCalc01Engine(): Promise<Calc01Engine> {
  return (await import("./engine")).evaluateCalculatorExpression;
}

export async function loadCalc01RpnEngine(): Promise<Calc01RpnEngine> {
  return (await import("./rpn")).calc01RpnEngine;
}
