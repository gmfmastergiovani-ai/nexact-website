import type { Top01Engine } from "./engine";

export async function loadTop01Engine(): Promise<Top01Engine> {
  return (await import("./engine")).top01Engine;
}
