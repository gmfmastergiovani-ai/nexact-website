import type { EncryptedCache } from "@/platform/sync";

export class CacheModule {
  constructor(private readonly cache: EncryptedCache) {}
  get<T>(key: string, allowExpired = false) {
    return this.cache.get<T>(key, { allowExpired });
  }
  set<T>(key: string, value: T, ttlSeconds?: number) {
    return this.cache.set(key, value, ttlSeconds);
  }
  remove(key: string) {
    return this.cache.remove(key);
  }
}
