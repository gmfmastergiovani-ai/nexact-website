import type { NexactHttpClient } from "../http-client";

export class DownloadsModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly product: string,
  ) {}
  list(
    filters: {
      architecture?: string;
      channel?: string;
      platform?: string;
    } = {},
  ) {
    const query = new URLSearchParams({ "filter[product]": this.product });
    for (const [key, value] of Object.entries(filters))
      if (value) query.set(`filter[${key}]`, value);
    return this.http.get<unknown>(`/api/v1/downloads?${query}`, false);
  }
  latest(
    filters: {
      architecture?: string;
      channel?: string;
      platform?: string;
    } = {},
  ) {
    const query = new URLSearchParams({ product: this.product, ...filters });
    return this.http.get<unknown>(`/api/v1/downloads/latest?${query}`, false);
  }
}
