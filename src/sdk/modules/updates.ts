import type { NexactHttpClient } from "../http-client";

export class UpdatesModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly context: {
      channel: string;
      product: string;
      version: string;
    },
  ) {}
  check(platform?: string) {
    return this.http.post<unknown>(
      "/api/v1/updates/check",
      {
        channel: this.context.channel,
        currentVersion: this.context.version,
        platform,
        product: this.context.product,
      },
      false,
    );
  }
}
