import type { Con01Engine } from "./engine";

export async function loadCon01Engine(): Promise<Con01Engine> {
  return (await import("./engine")).con01Engine;
}
