import type { DomainEntity, EntityId } from "./common";

export type AIUseCase =
  "support" | "automation" | "analytics" | "content" | "classification";

export type AIJob = DomainEntity & {
  inputRef?: string | null;
  outputRef?: string | null;
  requestedBy: EntityId;
  statusLabel: "queued" | "running" | "completed" | "failed";
  useCase: AIUseCase;
};
