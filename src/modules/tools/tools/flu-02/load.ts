import type { Flu02Engine } from "./engine";

export async function loadFlu02Engine(): Promise<Flu02Engine> {
  return (await import("./engine")).flu02Engine;
}
