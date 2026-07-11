import type { DomainEntity, EntityId, PaginatedResult } from "@/server/domain";
import type { Repository } from "@/server/repositories/repository";
import { serviceError, serviceOk, type ServiceResult } from "./service-result";

export class BaseService<T extends DomainEntity> {
  constructor(protected readonly repository: Repository<T>) {}

  async findById(id: EntityId): Promise<ServiceResult<T>> {
    const record = await this.repository.findById(id);
    return record
      ? serviceOk(record)
      : serviceError("NOT_FOUND", `Registro ${id} não encontrado.`);
  }

  async list(): Promise<ServiceResult<PaginatedResult<T>>> {
    return serviceOk(await this.repository.list());
  }
}
