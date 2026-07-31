import { EncryptedCache } from "@/platform/sync";

import type { NexactSdkTokens, NexactSdkTokenStore } from "./types";

export class EncryptedTokenStore implements NexactSdkTokenStore {
  constructor(private readonly cache: EncryptedCache) {}
  async clear() {
    await this.cache.remove("auth.tokens");
  }
  async get() {
    return this.cache.get<NexactSdkTokens>("auth.tokens", {
      allowExpired: true,
    });
  }
  async set(tokens: NexactSdkTokens) {
    const ttl = Math.max(
      60,
      Math.floor((new Date(tokens.expiresAt).getTime() - Date.now()) / 1000) +
        30 * 24 * 60 * 60,
    );
    await this.cache.set("auth.tokens", tokens, ttl);
  }
}
