import type { Cal01Engine } from "./engine";

export async function loadCal01Engine(): Promise<Cal01Engine> {
  return (await import("./engine")).cal01Engine;
}
