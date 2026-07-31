import type { NexactHttpClient } from "../http-client";

export class DevicesModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly product: string,
  ) {}
  list() {
    return this.http.get<unknown[]>(
      `/api/v1/devices?appSlug=${encodeURIComponent(this.product)}`,
    );
  }
  register(input: {
    appVersion?: string;
    fingerprint: string;
    licenseId?: string;
    metadata?: Record<string, unknown>;
    name: string;
    platform: "ANDROID" | "IOS" | "WEB" | "WINDOWS" | "MACOS" | "LINUX";
  }) {
    return this.http.post("/api/v1/devices", {
      appSlug: this.product,
      ...input,
    });
  }
  update(
    id: string,
    input: {
      appVersion?: string;
      metadata?: Record<string, unknown>;
      name?: string;
    },
  ) {
    return this.http.patch(`/api/v1/devices/${encodeURIComponent(id)}`, input);
  }
  remove(id: string) {
    return this.http.delete(`/api/v1/devices/${encodeURIComponent(id)}`);
  }
}
