import {
  ConnectivityMonitor,
  IntelligentSyncEngine,
  type PendingMutation,
  type SyncState,
} from "@/platform/sync";

export class SynchronizationModule {
  private removeConnectivityListener?: () => void;
  private removeManualListener?: () => void;

  constructor(
    private readonly engine: IntelligentSyncEngine,
    private readonly connectivity: ConnectivityMonitor,
  ) {
    this.engine.onStateChange((state) => this.publish(state));
  }

  private publish(state: SyncState) {
    if (
      typeof globalThis.dispatchEvent === "function" &&
      typeof CustomEvent !== "undefined"
    ) {
      globalThis.dispatchEvent(
        new CustomEvent("nexact:sync-state", {
          detail: {
            lastSyncAt: state.lastSyncAt,
            phase: state.phase === "idle" ? "online" : state.phase,
          },
        }),
      );
    }
  }

  start(intervalMs?: number) {
    this.removeConnectivityListener = this.connectivity.onChange((state) =>
      this.engine.setConnectivity(state),
    );
    this.connectivity.start();
    this.engine.start(intervalMs);
    if (typeof globalThis.addEventListener === "function") {
      const listener = () => void this.sync();
      globalThis.addEventListener("nexact:sync-request", listener);
      this.removeManualListener = () =>
        globalThis.removeEventListener("nexact:sync-request", listener);
    }
  }

  stop() {
    this.removeConnectivityListener?.();
    this.removeManualListener?.();
    this.connectivity.stop();
    this.engine.stop();
  }

  enqueue(mutation: PendingMutation) {
    return this.engine.enqueue(mutation);
  }
  sync() {
    return this.engine.sync();
  }
  recover() {
    return this.engine.recoverAndSync();
  }
  onStateChange(listener: (state: SyncState) => void) {
    return this.engine.onStateChange(listener);
  }
  get state() {
    return this.engine.currentState;
  }
}
