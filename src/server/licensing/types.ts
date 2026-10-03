import type { LicenseStatus } from "@prisma/client";

export type LicenseType =
  | "ANNUAL"
  | "BETA"
  | "CORPORATE"
  | "EDUCATIONAL"
  | "FREE"
  | "LIFETIME"
  | "MONTHLY"
  | "TRIAL";

export type LicenseDecisionReason =
  | "DEVICE_NOT_BOUND"
  | "DEVICE_LIMIT_REACHED"
  | "EXPIRED"
  | "LICENSE_NOT_FOUND"
  | "PENDING"
  | "REVOKED"
  | "SUSPENDED"
  | "VALID";

export type LicenseSummary = {
  app: {
    id: string;
    name: string;
    slug: string;
  };
  activatedAt: null | string;
  deviceLimit: null | number;
  devicesInUse: number;
  features: string[];
  graceUntil: null | string;
  id: string;
  plan: {
    id: string;
    name: string;
    slug: string;
  };
  revokedAt: null | string;
  seats: number;
  signature: string;
  source: string;
  status: LicenseStatus;
  suspendedAt: null | string;
  type: string;
  updatedAt: string;
  userId: null | string;
  validFrom: string;
  validUntil: null | string;
};

export type LicenseValidationDecision = {
  allowed: boolean;
  checkedAt: string;
  device: null | {
    fingerprint: string;
    id: string;
    name: string;
    platform: string;
  };
  license: null | LicenseSummary;
  reason: LicenseDecisionReason;
  signature: string;
};
