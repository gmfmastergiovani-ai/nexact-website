import type { ConnectivityState } from "./types";

type ConnectivityListener = (state: ConnectivityState) => void;

export class ConnectivityMonitor {
  private interval?: ReturnType<typeof setInterval>;
  private listeners = new Set<ConnectivityListener>();
  private state: ConnectivityState = "online";
  private readonly handleBrowserOnline = () => void this.check();
  private readonly handleBrowserOffline = () => this.update("offline");

  constructor(
    private readonly healthCheck: () => Promise<boolean>,
    private readonly intervalMs = 30_000,
  ) {}

  get current() {
    return this.state;
  }
  onChange(listener: ConnectivityListener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private update(next: ConnectivityState) {
    if (this.state === next) return;
    this.state = next;
    for (const listener of this.listeners) listener(next);
  }

  async check() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      this.update("offline");
      return this.state;
    }
    try {
      this.update((await this.healthCheck()) ? "online" : "degraded");
    } catch {
      this.update("offline");
    }
    return this.state;
  }

  start() {
    if (this.interval) return;
    if (typeof globalThis.addEventListener === "function") {
      globalThis.addEventListener("online", this.handleBrowserOnline);
      globalThis.addEventListener("offline", this.handleBrowserOffline);
    }
    void this.check();
    this.interval = setInterval(() => void this.check(), this.intervalMs);
  }

  stop() {
    if (this.interval) clearInterval(this.interval);
    this.interval = undefined;
    if (typeof globalThis.removeEventListener === "function") {
      globalThis.removeEventListener("online", this.handleBrowserOnline);
      globalThis.removeEventListener("offline", this.handleBrowserOffline);
    }
  }
}
