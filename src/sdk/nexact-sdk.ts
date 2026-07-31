import { RuntimeConfigClient } from "@/platform/remote-config-client";
import {
  ConnectivityMonitor,
  EncryptedCache,
  EncryptedSyncStore,
  IntelligentSyncEngine,
  PlatformSyncTransport,
} from "@/platform/sync";

import { NexactSdkError } from "./errors";
import { NexactHttpClient } from "./http-client";
import { AuthenticationModule } from "./modules/authentication";
import { CacheModule } from "./modules/cache";
import { CentralApiModule } from "./modules/central-api";
import { DevicesModule } from "./modules/devices";
import { DownloadsModule } from "./modules/downloads";
import { FeedbackModule } from "./modules/feedback";
import { LicensingModule } from "./modules/licensing";
import {
  FeatureFlagsModule,
  RemoteConfigurationModule,
} from "./modules/runtime-config";
import { SynchronizationModule } from "./modules/sync";
import { TelemetryModule } from "./modules/telemetry";
import { UpdatesModule } from "./modules/updates";
import { EncryptedTokenStore } from "./token-store";
import type { NexactSdkOptions } from "./types";

export class NexactSdk {
  readonly api: CentralApiModule;
  readonly auth: AuthenticationModule;
  readonly cache: CacheModule;
  readonly configurations: RemoteConfigurationModule;
  readonly devices: DevicesModule;
  readonly downloads: DownloadsModule;
  readonly featureFlags: FeatureFlagsModule;
  readonly feedback: FeedbackModule;
  readonly licensing: LicensingModule;
  readonly sync: SynchronizationModule;
  readonly telemetry: TelemetryModule;
  readonly updates: UpdatesModule;

  constructor(options: NexactSdkOptions) {
    const base = new URL(options.baseUrl);
    if (
      base.protocol !== "https:" &&
      !["localhost", "127.0.0.1"].includes(base.hostname)
    ) {
      throw new NexactSdkError(
        "MISUSE",
        "O SDK exige HTTPS fora do ambiente local.",
      );
    }
    if (!options.product) {
      throw new NexactSdkError(
        "MISUSE",
        "O identificador do produto é obrigatório.",
      );
    }

    const fetcher = options.fetch ?? globalThis.fetch.bind(globalThis);
    const encryptedCache = new EncryptedCache(
      options.storage,
      `nexact-sdk:${options.product}`,
      options.getEncryptionSecret,
    );
    const tokens = new EncryptedTokenStore(encryptedCache);
    const http = new NexactHttpClient({
      baseUrl: base.toString(),
      fetch: fetcher,
      timeoutMs: options.requestTimeoutMs ?? 15_000,
      tokens,
    });

    this.auth = new AuthenticationModule(http, tokens);
    http.setUnauthorizedHandler(() => this.auth.refresh());
    this.api = new CentralApiModule(http);
    this.cache = new CacheModule(encryptedCache);
    this.devices = new DevicesModule(http, options.product);
    this.downloads = new DownloadsModule(http, options.product);
    this.feedback = new FeedbackModule(http, options.product);
    this.licensing = new LicensingModule(http, options.product);
    this.telemetry = new TelemetryModule(http, options.product);
    this.updates = new UpdatesModule(http, {
      channel: options.channel ?? "stable",
      product: options.product,
      version: options.version ?? "0.0.0",
    });

    const runtimeClient = new RuntimeConfigClient({
      baseUrl: base.toString(),
      cache: {
        get: (key) =>
          encryptedCache.get<string>(`runtime:${key}`, {
            allowExpired: true,
          }),
        remove: (key) => encryptedCache.remove(`runtime:${key}`),
        set: (key, value) => encryptedCache.set(`runtime:${key}`, value),
      },
      channel: options.channel,
      fetch: fetcher,
      getAccessToken: () => this.auth.getAccessToken(),
      product: options.product,
      version: options.version,
    });
    this.featureFlags = new FeatureFlagsModule(runtimeClient);
    this.configurations = new RemoteConfigurationModule(runtimeClient);

    const store = new EncryptedSyncStore(encryptedCache);
    const transport = new PlatformSyncTransport({
      baseUrl: base.toString(),
      fetch: fetcher,
      getAccessToken: () => this.auth.getAccessToken(),
      product: options.product,
    });
    const connectivity = new ConnectivityMonitor(async () => {
      try {
        return (await fetcher(new URL("/api/health", base))).ok;
      } catch {
        return false;
      }
    });
    const engine = new IntelligentSyncEngine({
      recovery: {
        cleanup: async () => {
          await store.clearExpired();
        },
        revalidateLicense: async () => {
          await this.licensing.list();
        },
        refreshDevice: async () => {
          await this.devices.list();
        },
        refreshRuntimeConfig: async () => {
          await runtimeClient.refresh();
        },
        renewSession: async () => {
          await this.auth.getAccessToken();
        },
      },
      store,
      transport,
    });
    this.sync = new SynchronizationModule(engine, connectivity);
  }

  start() {
    this.sync.start();
    return this;
  }

  destroy() {
    this.sync.stop();
  }
}
