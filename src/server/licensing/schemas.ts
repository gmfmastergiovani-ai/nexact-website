import { z } from "zod";

export const licenseTypeSchema = z.enum([
  "FREE",
  "BETA",
  "TRIAL",
  "MONTHLY",
  "ANNUAL",
  "LIFETIME",
  "EDUCATIONAL",
  "CORPORATE",
]);

export const createLicenseSchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  deviceLimit: z.number().int().positive().nullable().optional(),
  features: z.array(z.string().min(1).max(80)).default([]),
  graceDays: z.number().int().min(0).max(90).optional(),
  planId: z.string().min(1).optional(),
  planSlug: z.string().min(1).max(120).optional(),
  seats: z.number().int().positive().default(1),
  source: z.string().min(2).max(80).default("SYSTEM"),
  type: licenseTypeSchema.default("FREE"),
  userId: z.string().min(1).optional(),
  validFrom: z.string().datetime().optional(),
  validUntil: z.string().datetime().nullable().optional(),
});

export const validateLicenseSchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  deviceFingerprint: z.string().min(8).max(180).optional(),
  licenseId: z.string().min(1).optional(),
});

export const licenseActionSchema = z.object({
  deviceLimit: z.number().int().positive().nullable().optional(),
  graceDays: z.number().int().min(0).max(90).optional(),
  notes: z.string().max(1000).optional(),
  planId: z.string().min(1).optional(),
  planSlug: z.string().min(1).max(120).optional(),
  validUntil: z.string().datetime().nullable().optional(),
});

export const licenseListQuerySchema = z.object({
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  includeExpired: z.coerce.boolean().optional(),
  status: z
    .enum(["ACTIVE", "TRIAL", "EXPIRED", "REVOKED", "PENDING", "SUSPENDED"])
    .optional(),
});

export const adminLicenseListQuerySchema = licenseListQuerySchema.extend({
  email: z.string().email().optional(),
  userId: z.string().min(1).optional(),
});
