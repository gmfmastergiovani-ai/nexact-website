import type { Str01Engine } from "./engine";

export async function loadStr01Engine(): Promise<Str01Engine> {
  return (await import("./engine")).str01Engine;
}
