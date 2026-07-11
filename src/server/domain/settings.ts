import type { DomainEntity, EntityId } from "./common";

export type SettingsScope = "user" | "company" | "app" | "platform";

export type SettingsRecord = DomainEntity & {
  key: string;
  scope: SettingsScope;
  scopeId?: EntityId | null;
  value:
    boolean | number | string | readonly string[] | Record<string, unknown>;
};
