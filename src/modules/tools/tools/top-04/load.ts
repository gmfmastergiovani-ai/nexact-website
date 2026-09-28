export async function loadTop04Engine() {
  return import("./engine").then((module) => module.top04Engine);
}
