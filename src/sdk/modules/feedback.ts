import type { NexactHttpClient } from "../http-client";

export class FeedbackModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly product: string,
  ) {}
  send(input: {
    category?: string;
    description: string;
    diagnostics?: Record<string, unknown>;
    priority?: string;
    title: string;
  }) {
    return this.http.post("/api/v1/feedbacks", {
      appSlug: this.product,
      ...input,
    });
  }
}
