type FeatureFlagEnvironment = Readonly<Record<string, string | undefined>>;

function readBooleanFlag(value: string | undefined, fallback = false): boolean {
  if (value === undefined || value === "") return fallback;
  return ["1", "true", "yes", "on"].includes(value.trim().toLowerCase());
}

export function getRuntimeFeatureFlags(
  environment: FeatureFlagEnvironment = process.env,
) {
  return {
    aiAssistant: false,
    auth2fa: false,
    billing: false,
    customerPortalBackend: false,
    downloads: false,
    nexactTools: readBooleanFlag(environment.NXT_ENABLED),
    oauth: false,
  } as const;
}

export const featureFlags = getRuntimeFeatureFlags();

export function isNexactToolsEnabled(
  environment: FeatureFlagEnvironment = process.env,
) {
  return getRuntimeFeatureFlags(environment).nexactTools;
}
