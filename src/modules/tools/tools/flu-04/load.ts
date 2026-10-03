import type { Flu04Engine } from "./engine";

export async function loadFlu04Engine(): Promise<Flu04Engine> {
  return (await import("./engine")).flu04Engine;
}
