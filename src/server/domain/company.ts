import type { DomainEntity } from "./common";

export type CompanySize = "individual" | "small" | "medium" | "enterprise";

export type Company = DomainEntity & {
  billingEmail?: string | null;
  document?: string | null;
  name: string;
  size: CompanySize;
  slug: string;
};
