import type { Ele03Engine } from "./engine";

export async function loadEle03Engine(): Promise<Ele03Engine> {
  return (await import("./engine")).ele03Engine;
}
