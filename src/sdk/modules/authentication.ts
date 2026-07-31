import { NexactSdkError } from "../errors";
import type { NexactHttpClient } from "../http-client";
import type { NexactSdkTokenStore } from "../types";

type AuthResponse = {
  accessToken: string;
  expiresInSeconds: number;
  refreshToken: string;
  session: { expiresAt: string; id: string };
  tokenType: "Bearer";
  user: {
    email: string;
    emailVerified: boolean;
    fullName: string;
    id: string;
    nexactId: string;
    role: string;
  };
};

export class AuthenticationModule {
  constructor(
    private readonly http: NexactHttpClient,
    private readonly tokens: NexactSdkTokenStore,
  ) {}

  private async persist(response: AuthResponse) {
    await this.tokens.set({
      accessToken: response.accessToken,
      expiresAt: new Date(
        Date.now() + response.expiresInSeconds * 1000,
      ).toISOString(),
      refreshToken: response.refreshToken,
    });
    return response;
  }

  async login(input: {
    device?: Record<string, unknown>;
    email: string;
    password: string;
  }) {
    if (!input.email || !input.password)
      throw new NexactSdkError("MISUSE", "E-mail e senha são obrigatórios.");
    return this.persist(
      await this.http.post<AuthResponse>(
        "/api/v1/nexact-id/login",
        input,
        false,
      ),
    );
  }

  async refresh() {
    const current = await this.tokens.get();
    if (!current?.refreshToken) return false;
    try {
      await this.persist(
        await this.http.post<AuthResponse>(
          "/api/v1/nexact-id/session/refresh",
          { refreshToken: current.refreshToken },
          false,
        ),
      );
      return true;
    } catch {
      await this.tokens.clear();
      return false;
    }
  }

  async logout(allSessions = false) {
    const current = await this.tokens.get();
    try {
      if (current)
        await this.http.post("/api/v1/nexact-id/logout", {
          allSessions,
          refreshToken: current.refreshToken,
        });
    } finally {
      await this.tokens.clear();
    }
  }

  async getAccessToken() {
    const current = await this.tokens.get();
    if (!current)
      throw new NexactSdkError(
        "AUTHENTICATION",
        "Sessão NEXACT ID não encontrada.",
      );
    if (
      new Date(current.expiresAt).getTime() <= Date.now() + 30_000 &&
      !(await this.refresh())
    )
      throw new NexactSdkError(
        "AUTHENTICATION",
        "Não foi possível renovar a sessão NEXACT ID.",
      );
    return (await this.tokens.get())?.accessToken ?? current.accessToken;
  }
}
