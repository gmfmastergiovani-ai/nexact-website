export async function loadCad01Parser() {
  return import("./parser").then((module) => module.cad01Parser);
}
