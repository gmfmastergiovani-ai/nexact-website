import { RuntimeConfigClient } from "@/platform/remote-config-client";

export class FeatureFlagsModule {
  constructor(private readonly client: RuntimeConfigClient) {}
  async all() {
    return (await this.client.get()).snapshot.flags;
  }
  refresh() {
    return this.client.refresh();
  }
  async isEnabled(key: string, fallback = false) {
    return (await this.client.get()).snapshot.flags[key] ?? fallback;
  }
}

export class RemoteConfigurationModule {
  constructor(private readonly client: RuntimeConfigClient) {}
  async all() {
    return (await this.client.get()).snapshot.configurations;
  }
  refresh() {
    return this.client.refresh();
  }
  async value<T>(key: string, fallback: T) {
    return (
      ((await this.client.get()).snapshot.configurations[key] as
        T | undefined) ?? fallback
    );
  }
}
