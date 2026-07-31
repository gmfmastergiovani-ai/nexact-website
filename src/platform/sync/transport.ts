import type { PendingMutation, SyncTransport } from "./types";

export class PlatformSyncTransport implements SyncTransport {
  constructor(
    private readonly options: {
      baseUrl: string;
      fetch?: typeof fetch;
      getAccessToken: () => Promise<string>;
      product: string;
    },
  ) {}

  private async request(path: string, init?: RequestInit) {
    const token = await this.options.getAccessToken();
    const response = await (this.options.fetch ?? globalThis.fetch)(
      new URL(path, this.options.baseUrl),
      {
        ...init,
        headers: {
          ...init?.headers,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      },
    );
    if (!response.ok) throw new Error(`sync-api:${response.status}`);
    return response.json() as Promise<{ data: unknown }>;
  }

  async pull(input: { cursor?: string; limit?: number }) {
    const query = new URLSearchParams({
      product: this.options.product,
      ...(input.cursor ? { cursor: input.cursor } : {}),
      ...(input.limit ? { limit: String(input.limit) } : {}),
    });
    const body = await this.request(`/api/v1/sync?${query}`);
    return body.data as Awaited<ReturnType<SyncTransport["pull"]>>;
  }

  async push(mutations: PendingMutation[]) {
    const body = await this.request("/api/v1/sync", {
      body: JSON.stringify({ mutations, product: this.options.product }),
      method: "POST",
    });
    return body.data as Awaited<ReturnType<SyncTransport["push"]>>;
  }
}
