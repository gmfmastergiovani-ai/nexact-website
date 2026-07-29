import type { Platform } from "@prisma/client";

export type DeviceSummary = {
  activatedAt: null | string;
  app: null | {
    id: string;
    name: string;
    slug: string;
  };
  appId: null | string;
  appVersion: null | string;
  createdAt: string;
  deletedAt: null | string;
  fingerprint: string;
  id: string;
  lastSeenAt: null | string;
  licenseId: null | string;
  metadata: unknown;
  name: string;
  platform: Platform;
  revokedAt: null | string;
  status: string;
  trustLevel: string;
  updatedAt: string;
  user: {
    email: string;
    fullName: string;
    id: string;
    nexactId: string;
  };
  userId: string;
};

export type DeviceRegistrationResult = {
  device: DeviceSummary;
  registered: boolean;
};
