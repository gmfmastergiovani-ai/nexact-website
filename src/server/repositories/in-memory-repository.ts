import type { DomainEntity, EntityId, PaginatedResult } from "@/server/domain";
import type { Repository, RepositoryQuery } from "./repository";

const now = () => new Date().toISOString();

export class InMemoryRepository<
  T extends DomainEntity,
> implements Repository<T> {
  private readonly records = new Map<EntityId, T>();

  constructor(seed: readonly T[] = []) {
    seed.forEach((item) => this.records.set(item.id, item));
  }

  async create(data: Omit<T, "createdAt" | "updatedAt">): Promise<T> {
    const timestamp = now();
    const record = { ...data, createdAt: timestamp, updatedAt: timestamp } as T;
    this.records.set(record.id, record);
    return record;
  }

  async delete(id: EntityId): Promise<boolean> {
    return this.records.delete(id);
  }

  async findById(id: EntityId): Promise<T | null> {
    return this.records.get(id) ?? null;
  }

  async list(query: RepositoryQuery<T> = {}): Promise<PaginatedResult<T>> {
    const limit = query.limit ?? 50;
    const data = Array.from(this.records.values()).slice(0, limit);
    return { cursor: null, data, total: this.records.size };
  }

  async update(id: EntityId, data: Partial<T>): Promise<T | null> {
    const current = this.records.get(id);
    if (!current) return null;

    const updated = { ...current, ...data, id, updatedAt: now() };
    this.records.set(id, updated);
    return updated;
  }
}
