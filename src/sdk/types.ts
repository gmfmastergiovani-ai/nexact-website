import type { KeyValueStorage } from "@/platform/sync";

export type NexactSdkTokens = {
  accessToken: string;
  expiresAt: string;
  refreshToken: string;
};

export interface NexactSdkTokenStore {
  clear(): Promise<void>;
  get(): Promise<NexactSdkTokens | null>;
  set(tokens: NexactSdkTokens): Promise<void>;
}

export type NexactSdkOptions = {
  baseUrl: string;
  channel?: "development" | "preview" | "beta" | "stable";
  fetch?: typeof fetch;
  getEncryptionSecret: () => Promise<string>;
  product: string;
  requestTimeoutMs?: number;
  storage: KeyValueStorage;
  version?: string;
};

export type NexactApiEnvelope<T> = {
  data: T;
  meta?: Record<string, unknown>;
  ok: true;
};

export type NexactApiErrorEnvelope = {
  error: { code?: string; details?: Record<string, unknown>; message?: string };
  ok: false;
};
