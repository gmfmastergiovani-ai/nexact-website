import type {
  DomainEntity,
  EntityId,
  PaginatedResult,
  PaginationParams,
} from "@/server/domain";

export type RepositoryQuery<T> = Partial<Record<keyof T, unknown>> &
  PaginationParams;

export interface Repository<T extends DomainEntity> {
  create(data: Omit<T, "createdAt" | "updatedAt">): Promise<T>;
  delete(id: EntityId): Promise<boolean>;
  findById(id: EntityId): Promise<T | null>;
  list(query?: RepositoryQuery<T>): Promise<PaginatedResult<T>>;
  update(id: EntityId, data: Partial<T>): Promise<T | null>;
}

export type RepositoryRegistry = {
  [domain: string]: Repository<DomainEntity>;
};
