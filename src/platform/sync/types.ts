export type ConnectivityState = "online" | "offline" | "degraded";
export type SyncPhase = "idle" | "syncing" | "pending" | "offline" | "error";

export type SyncRecord<T = unknown> = {
  collection: string;
  data: T;
  deleted?: boolean;
  id: string;
  updatedAt: string;
  version: number;
};

export type PendingMutation<T = unknown> = SyncRecord<T> & {
  baseVersion: number;
  clientMutationId: string;
};

export type SyncConflict<T = unknown> = {
  local: PendingMutation<T>;
  server: SyncRecord<T>;
};

export type SyncState = {
  connectivity: ConnectivityState;
  error?: string;
  lastSyncAt?: string;
  pendingCount: number;
  phase: SyncPhase;
};

export interface SyncStore {
  clearExpired(): Promise<number>;
  getCursor(): Promise<string | null>;
  listPending(): Promise<PendingMutation[]>;
  removePending(clientMutationId: string): Promise<void>;
  savePending(mutation: PendingMutation): Promise<void>;
  setCursor(cursor: string): Promise<void>;
  upsertRecords(records: SyncRecord[]): Promise<void>;
}

export interface SyncTransport {
  pull(input: {
    cursor?: string;
    limit?: number;
  }): Promise<{ cursor: string; hasMore: boolean; records: SyncRecord[] }>;
  push(mutations: PendingMutation[]): Promise<{
    accepted: { clientMutationId: string; record: SyncRecord }[];
    conflicts: SyncConflict[];
  }>;
}

export type ConflictResolver = (
  conflict: SyncConflict,
) => Promise<"local" | "server" | SyncRecord>;

export type RecoveryHooks = {
  cleanup: () => Promise<void>;
  revalidateLicense: () => Promise<void>;
  refreshDevice: () => Promise<void>;
  refreshRuntimeConfig: () => Promise<void>;
  renewSession: () => Promise<void>;
};
