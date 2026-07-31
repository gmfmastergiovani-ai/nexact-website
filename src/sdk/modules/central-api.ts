import { NexactSdkError } from "../errors";
import type { NexactHttpClient } from "../http-client";

export class CentralApiModule {
  constructor(private readonly http: NexactHttpClient) {}

  request<T>(path: string, init?: RequestInit & { authenticated?: boolean }) {
    if (!path.startsWith("/api/v1/"))
      throw new NexactSdkError(
        "MISUSE",
        "O SDK permite apenas rotas versionadas /api/v1/.",
      );
    return this.http.request<T>(path, init);
  }
}
