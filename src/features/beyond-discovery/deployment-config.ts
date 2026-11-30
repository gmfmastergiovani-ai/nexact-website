export type DeploymentMode = "host" | "standalone";
export type BdDeployment = {
  deploymentMode: DeploymentMode;
  publicOrigin?: string;
  basePath: string;
  assetBase: string;
  cookiePath: string;
  canonicalHost?: string;
  brandName: "Beyond Discovery";
  productFamily: "Beyond Discovery";
  supportEmail?: string;
  transactionalFrom?: string;
  replyTo?: string;
};
type Environment = Record<string, string | undefined>;
const path = (value: string) => {
  if (!/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]*$/.test(value))
    throw new Error("Invalid BD path");
  return value === "/" ? "/" : value.replace(/\/$/, "");
};
function origin(value: string, env: Environment) {
  const url = new URL(value);
  if (
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/" ||
    !["https:", "http:"].includes(url.protocol)
  )
    throw new Error("Invalid BD origin");
  if (
    env.NODE_ENV === "production" &&
    url.protocol !== "https:" &&
    !(
      env.BD_ALLOW_LOCAL_HTTP === "1" &&
      ["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
    )
  )
    throw new Error("BD production origin requires HTTPS");
  return url.origin;
}
export function parseBdDeployment(env: Environment = {}): BdDeployment {
  const deploymentMode = env.BD_DEPLOYMENT_MODE ?? "host";
  if (deploymentMode !== "host" && deploymentMode !== "standalone")
    throw new Error("Invalid BD deployment mode");
  // Compatibility default for the current route adapter; never used by the progress domain.
  const basePath = path(
    env.BD_BASE_PATH ??
      (deploymentMode === "standalone" ? "/" : "/beyonddiscovery"),
  );
  const cookiePath = path(env.BD_COOKIE_PATH ?? basePath);
  if (!(
    cookiePath === "/" ||
    cookiePath === basePath ||
    basePath.startsWith(cookiePath + "/")
  ))
    throw new Error("BD cookie path does not cover product routes");
  if (
    deploymentMode === "standalone" &&
    (basePath !== "/" || cookiePath !== "/")
  )
    throw new Error("Standalone BD requires root paths");
  const publicOrigin = env.BD_PUBLIC_ORIGIN
    ? origin(env.BD_PUBLIC_ORIGIN, env)
    : undefined;
  let assetBase = env.BD_ASSET_BASE ?? "/beyond-discovery";
  if (/^https?:/.test(assetBase)) {
    const url = new URL(assetBase);
    const baseOrigin = origin(url.origin, env);
    if (url.username || url.password || url.search || url.hash)
      throw new Error("Invalid BD asset base");
    assetBase =
      baseOrigin + (path(url.pathname) === "/" ? "" : path(url.pathname));
  } else assetBase = path(assetBase);
  for (const key of [
    "BD_SUPPORT_EMAIL",
    "BD_TRANSACTIONAL_FROM",
    "BD_REPLY_TO",
  ]) {
    if (env[key] && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(env[key]!))
      throw new Error("Invalid BD mail address");
  }
  const canonicalHost = env.BD_CANONICAL_HOST;
  if (
    canonicalHost &&
    (!publicOrigin || canonicalHost !== new URL(publicOrigin).host)
  )
    throw new Error("BD canonical host must match configured origin");
  return {
    deploymentMode,
    basePath,
    cookiePath,
    assetBase,
    publicOrigin,
    canonicalHost,
    brandName: "Beyond Discovery",
    productFamily: "Beyond Discovery",
    supportEmail: env.BD_SUPPORT_EMAIL,
    transactionalFrom: env.BD_TRANSACTIONAL_FROM,
    replyTo: env.BD_REPLY_TO,
  };
}
export function createBdUrls(config: BdDeployment) {
  function suffix(parts: string[]) {
    return parts
      .flatMap((p) => p.split("/"))
      .filter(Boolean)
      .map((p) => {
        if (p === "." || p === ".." || /[\\?#:]/.test(p))
          throw new Error("BD route requires domain-relative path segments");
        return encodeURIComponent(p);
      })
      .join("/");
  }
  function href(...parts: string[]) {
    const tail = suffix(parts),
      prefix = config.basePath === "/" ? "" : config.basePath;
    if (
      prefix &&
      ("/" + tail === prefix || ("/" + tail).startsWith(prefix + "/"))
    )
      throw new Error("BD base path supplied twice");
    return prefix + (tail ? "/" + tail : "") || "/";
  }
  return {
    href,
    absoluteUrl: (...parts: string[]) => {
      if (!config.publicOrigin)
        throw new Error("BD public origin not configured");
      return new URL(href(...parts), config.publicOrigin).href;
    },
    assetUrl: (...parts: string[]) =>
      (config.assetBase === "/" ? "" : config.assetBase) + "/" + suffix(parts),
  };
}

export function bdBuildEnvironment(env: Environment) {
  const c = parseBdDeployment(env);
  return {
    NEXT_PUBLIC_BD_PUBLIC_ORIGIN: c.publicOrigin ?? "",
    NEXT_PUBLIC_BD_BASE_PATH: c.basePath,
    NEXT_PUBLIC_BD_ASSET_BASE: c.assetBase,
    NEXT_PUBLIC_BD_COOKIE_PATH: c.cookiePath,
    NEXT_PUBLIC_BD_DEPLOYMENT_MODE: c.deploymentMode,
    NEXT_PUBLIC_BD_CANONICAL_HOST: c.canonicalHost ?? "",
    NEXT_PUBLIC_BD_SUPPORT_EMAIL: c.supportEmail ?? "",
    NEXT_PUBLIC_BD_TRANSACTIONAL_FROM: c.transactionalFrom ?? "",
    NEXT_PUBLIC_BD_REPLY_TO: c.replyTo ?? "",
    NEXT_PUBLIC_BD_ALLOW_LOCAL_HTTP: env.BD_ALLOW_LOCAL_HTTP ?? "",
  };
}
