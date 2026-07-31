import { versionThenTimestampResolver } from "./conflicts";
import type {
  ConflictResolver,
  ConnectivityState,
  PendingMutation,
  RecoveryHooks,
  SyncState,
  SyncStore,
  SyncTransport,
} from "./types";

type StateListener = (state: SyncState) => void;

export class IntelligentSyncEngine {
  private running?: Promise<void>;
  private timer?: ReturnType<typeof setInterval>;
  private state: SyncState = {
    connectivity: "online",
    pendingCount: 0,
    phase: "idle",
  };
  private listeners = new Set<StateListener>();

  constructor(
    private readonly options: {
      conflictResolvers?: Record<string, ConflictResolver>;
      defaultConflictResolver?: ConflictResolver;
      recovery: RecoveryHooks;
      store: SyncStore;
      transport: SyncTransport;
    },
  ) {}

  get currentState() {
    return this.state;
  }
  onStateChange(listener: StateListener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  private update(patch: Partial<SyncState>) {
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener(this.state);
  }

  async enqueue(mutation: PendingMutation) {
    await this.options.store.savePending(mutation);
    const pendingCount = (await this.options.store.listPending()).length;
    this.update({
      pendingCount,
      phase: this.state.connectivity === "offline" ? "offline" : "pending",
    });
  }

  setConnectivity(connectivity: ConnectivityState) {
    const reconnected =
      this.state.connectivity !== "online" && connectivity === "online";
    this.update({
      connectivity,
      phase: connectivity === "offline" ? "offline" : this.state.phase,
    });
    if (reconnected) void this.recoverAndSync();
  }

  start(intervalMs = 5 * 60_000) {
    if (this.timer) return;
    this.timer = setInterval(() => void this.recoverAndSync(), intervalMs);
    void this.sync();
  }

  stop() {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  async sync() {
    if (this.running) return this.running;
    if (this.state.connectivity === "offline") {
      this.update({ phase: "offline" });
      return;
    }
    this.running = this.performSync().finally(() => {
      this.running = undefined;
    });
    return this.running;
  }

  private async performSync() {
    this.update({ error: undefined, phase: "syncing" });
    try {
      const pending = await this.options.store.listPending();
      if (pending.length) {
        const pushed = await this.options.transport.push(pending);
        for (const accepted of pushed.accepted) {
          await this.options.store.upsertRecords([accepted.record]);
          await this.options.store.removePending(accepted.clientMutationId);
        }
        for (const conflict of pushed.conflicts) {
          const resolver =
            this.options.conflictResolvers?.[conflict.local.collection] ??
            this.options.defaultConflictResolver ??
            versionThenTimestampResolver();
          const resolution = await resolver(conflict);
          if (resolution === "server") {
            await this.options.store.upsertRecords([conflict.server]);
            await this.options.store.removePending(
              conflict.local.clientMutationId,
            );
          } else if (resolution !== "local") {
            await this.options.store.upsertRecords([resolution]);
            await this.options.store.removePending(
              conflict.local.clientMutationId,
            );
          }
        }
      }

      let cursor = (await this.options.store.getCursor()) ?? undefined;
      let hasMore = true;
      while (hasMore) {
        const batch = await this.options.transport.pull({ cursor, limit: 200 });
        await this.options.store.upsertRecords(batch.records);
        await this.options.store.setCursor(batch.cursor);
        cursor = batch.cursor;
        hasMore = batch.hasMore;
      }
      await this.options.store.clearExpired();
      const pendingCount = (await this.options.store.listPending()).length;
      this.update({
        lastSyncAt: new Date().toISOString(),
        pendingCount,
        phase: pendingCount ? "pending" : "idle",
      });
    } catch (error) {
      this.update({
        error:
          error instanceof Error ? error.message : "Falha de sincronização.",
        phase: "error",
      });
      throw error;
    }
  }

  async recoverAndSync() {
    await this.options.recovery.renewSession();
    await this.options.recovery.revalidateLicense();
    await this.options.recovery.refreshRuntimeConfig();
    await this.options.recovery.refreshDevice();
    await this.sync();
    await this.options.recovery.cleanup();
  }
}
