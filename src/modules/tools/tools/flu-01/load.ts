import type { Flu01Engine } from "./engine";

export async function loadFlu01Engine(): Promise<Flu01Engine> {
  return (await import("./engine")).flu01Engine;
}
