import type { Ele02Engine } from "./engine";

export async function loadEle02Engine(): Promise<Ele02Engine> {
  return (await import("./engine")).ele02Engine;
}
