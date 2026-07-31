import { NexactSdkError, normalizeSdkError } from "./errors";
import type {
  NexactApiEnvelope,
  NexactApiErrorEnvelope,
  NexactSdkTokenStore,
} from "./types";

export class NexactHttpClient {
  private refresh?: () => Promise<boolean>;

  constructor(
    private readonly options: {
      baseUrl: string;
      fetch: typeof fetch;
      timeoutMs: number;
      tokens: NexactSdkTokenStore;
    },
  ) {}

  setUnauthorizedHandler(handler: () => Promise<boolean>) {
    this.refresh = handler;
  }

  async request<T>(
    path: string,
    init: RequestInit & { authenticated?: boolean } = {},
    retried = false,
  ): Promise<T> {
    const authenticated = init.authenticated !== false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.options.timeoutMs);
    try {
      const tokens = authenticated ? await this.options.tokens.get() : null;
      if (authenticated && !tokens)
        throw new NexactSdkError(
          "AUTHENTICATION",
          "Sessão NEXACT ID não encontrada.",
        );
      const response = await this.options.fetch(
        new URL(path, this.options.baseUrl),
        {
          ...init,
          headers: {
            Accept: "application/json",
            ...(init.body ? { "Content-Type": "application/json" } : {}),
            ...init.headers,
            ...(tokens
              ? { Authorization: `Bearer ${tokens.accessToken}` }
              : {}),
          },
          signal: controller.signal,
        },
      );
      if (
        response.status === 401 &&
        authenticated &&
        !retried &&
        this.refresh &&
        (await this.refresh())
      )
        return this.request<T>(path, init, true);
      const body = (await response.json().catch(() => null)) as
        NexactApiEnvelope<T> | NexactApiErrorEnvelope | null;
      if (!response.ok || !body || body.ok === false) {
        const errorBody = body && body.ok === false ? body.error : undefined;
        const code =
          response.status === 401 || response.status === 403
            ? "AUTHENTICATION"
            : errorBody?.code?.includes("LICENSE")
              ? "LICENSE"
              : response.status === 400
                ? "INVALID_DATA"
                : "API";
        throw new NexactSdkError(
          code,
          errorBody?.message ??
            `A Plataforma NEXACT retornou HTTP ${response.status}.`,
          { details: errorBody?.details, status: response.status },
        );
      }
      return body.data;
    } catch (error) {
      throw normalizeSdkError(error);
    } finally {
      clearTimeout(timer);
    }
  }

  get<T>(path: string, authenticated = true) {
    return this.request<T>(path, { authenticated });
  }
  post<T>(path: string, data: unknown, authenticated = true) {
    return this.request<T>(path, {
      authenticated,
      body: JSON.stringify(data),
      method: "POST",
    });
  }
  patch<T>(path: string, data: unknown) {
    return this.request<T>(path, {
      body: JSON.stringify(data),
      method: "PATCH",
    });
  }
  delete<T>(path: string) {
    return this.request<T>(path, { method: "DELETE" });
  }
}
