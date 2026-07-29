import { z } from "zod";

export const devicePlatformSchema = z.enum([
  "ANDROID",
  "IOS",
  "WEB",
  "WINDOWS",
  "MACOS",
  "LINUX",
]);

export const registerDeviceSchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  appVersion: z.string().min(1).max(80).optional(),
  fingerprint: z.string().min(8).max(180),
  licenseId: z.string().min(1).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  name: z.string().min(2).max(120),
  platform: devicePlatformSchema.default("WEB"),
});

export const updateDeviceSchema = z.object({
  appVersion: z.string().min(1).max(80).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
  name: z.string().min(2).max(120).optional(),
});

export const deviceListQuerySchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  includeRemoved: z.coerce.boolean().optional(),
  status: z
    .enum(["PENDING", "ACTIVE", "REVOKED", "EXPIRED"])
    .optional(),
});

export const adminDeviceListQuerySchema = deviceListQuerySchema.extend({
  email: z.string().email().optional(),
  userId: z.string().min(1).optional(),
});
