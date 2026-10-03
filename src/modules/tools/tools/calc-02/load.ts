import type { Calc02Engine } from "./types";

export async function loadCalc02Engine(): Promise<Calc02Engine> {
  return (await import("./engine")).calc02Engine;
}
