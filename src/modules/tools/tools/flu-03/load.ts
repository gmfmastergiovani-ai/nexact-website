import type { Flu03Engine } from "./engine";

export async function loadFlu03Engine(): Promise<Flu03Engine> {
  return (await import("./engine")).flu03Engine;
}
