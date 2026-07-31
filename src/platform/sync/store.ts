import { EncryptedCache } from "./encrypted-cache";
import type { PendingMutation, SyncRecord, SyncStore } from "./types";

export class EncryptedSyncStore implements SyncStore {
  constructor(
    private readonly cache: EncryptedCache,
    private readonly recordTtlSeconds = 30 * 24 * 60 * 60,
  ) {}

  async clearExpired() {
    const before = await this.cache.get<SyncRecord[]>("records", {
      allowExpired: true,
    });
    const active = await this.cache.get<SyncRecord[]>("records");
    if (before && !active) return before.length;
    return 0;
  }

  async getCursor() {
    return this.cache.get<string>("cursor", { allowExpired: true });
  }
  async listPending() {
    return (
      (await this.cache.get<PendingMutation[]>("pending", {
        allowExpired: true,
      })) ?? []
    );
  }

  async removePending(clientMutationId: string) {
    const pending = await this.listPending();
    await this.cache.set(
      "pending",
      pending.filter((item) => item.clientMutationId !== clientMutationId),
    );
  }

  async savePending(mutation: PendingMutation) {
    const pending = await this.listPending();
    const index = pending.findIndex(
      (item) => item.clientMutationId === mutation.clientMutationId,
    );
    if (index >= 0) pending[index] = mutation;
    else pending.push(mutation);
    await this.cache.set("pending", pending);
  }

  async setCursor(cursor: string) {
    await this.cache.set("cursor", cursor);
  }

  async upsertRecords(records: SyncRecord[]) {
    const current =
      (await this.cache.get<SyncRecord[]>("records", { allowExpired: true })) ??
      [];
    const byKey = new Map(
      current.map((item) => [`${item.collection}:${item.id}`, item]),
    );
    for (const record of records)
      byKey.set(`${record.collection}:${record.id}`, record);
    await this.cache.set(
      "records",
      Array.from(byKey.values()),
      this.recordTtlSeconds,
    );
  }

  async listRecords<T = unknown>(collection?: string) {
    const records = (await this.cache.get<SyncRecord<T>[]>("records")) ?? [];
    return collection
      ? records.filter((item) => item.collection === collection)
      : records;
  }
}
