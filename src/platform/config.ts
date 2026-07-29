export type PlatformEnvironment =
  "development" | "test" | "staging" | "production";

export type PlatformConfig = {
  appName: "NEXACT Platform";
  defaultLocale: "pt-BR";
  environment: PlatformEnvironment;
  officialDomain: "https://nexact.com.br";
  phase: "P01";
  primaryInitialConsumer: "NexactCAD";
  publicBasePath: "/";
  timezone: "America/Sao_Paulo";
};

function normalizeEnvironment(value: string | undefined): PlatformEnvironment {
  if (value === "production") return "production";
  if (value === "test") return "test";
  if (value === "staging") return "staging";
  return "development";
}

export const platformConfig: PlatformConfig = {
  appName: "NEXACT Platform",
  defaultLocale: "pt-BR",
  environment: normalizeEnvironment(process.env.NODE_ENV),
  officialDomain: "https://nexact.com.br",
  phase: "P01",
  primaryInitialConsumer: "NexactCAD",
  publicBasePath: "/",
  timezone: "America/Sao_Paulo",
} as const;
