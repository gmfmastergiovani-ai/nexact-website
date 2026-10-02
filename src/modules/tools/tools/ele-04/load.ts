import type { Ele04Engine } from "./engine";

export async function loadEle04Engine(): Promise<Ele04Engine> {
  return (await import("./engine")).ele04Engine;
}
