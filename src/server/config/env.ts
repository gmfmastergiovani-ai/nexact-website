type EnvKey =
  | "NEXT_PUBLIC_APP_URL"
  | "DATABASE_URL"
  | "SUPABASE_URL"
  | "SUPABASE_ANON_KEY"
  | "SUPABASE_SERVICE_ROLE_KEY"
  | "DIRECT_URL"
  | "DATABASE_SHADOW_URL"
  | "PRISMA_LOG_LEVEL"
  | "JWT_SECRET"
  | "OAUTH_GOOGLE_CLIENT_ID"
  | "OAUTH_MICROSOFT_CLIENT_ID"
  | "OAUTH_GITHUB_CLIENT_ID"
  | "OAUTH_APPLE_CLIENT_ID"
  | "STORAGE_PROVIDER";

export const envKeys: readonly EnvKey[] = [
  "NEXT_PUBLIC_APP_URL",
  "DATABASE_URL",
  "DIRECT_URL",
  "DATABASE_SHADOW_URL",
  "PRISMA_LOG_LEVEL",
  "SUPABASE_URL",
  "SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "JWT_SECRET",
  "OAUTH_GOOGLE_CLIENT_ID",
  "OAUTH_MICROSOFT_CLIENT_ID",
  "OAUTH_GITHUB_CLIENT_ID",
  "OAUTH_APPLE_CLIENT_ID",
  "STORAGE_PROVIDER",
];

export const getOptionalEnv = (key: EnvKey) => process.env[key] ?? null;

export const appConfig = {
  appUrl: getOptionalEnv("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
  environment: process.env.NODE_ENV ?? "development",
  storageProvider: getOptionalEnv("STORAGE_PROVIDER") ?? "supabase-storage",
} as const;
