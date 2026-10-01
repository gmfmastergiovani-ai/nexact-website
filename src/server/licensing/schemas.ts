import { z } from "zod";

import {
  entitlementCatalogVersions,
  isKnownEntitlementCapability,
  NEXACTCAD_ENTITLEMENT_AUDIENCE,
  NEXACTCAD_PRODUCT_ID,
  NEXACTCAD_SNAPSHOT_PRODUCT,
} from "./capability-catalog";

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
  audience: z.literal(NEXACTCAD_ENTITLEMENT_AUDIENCE).optional(),
  appId: z.string().min(1).optional(),
  appSlug: z.string().min(1).max(120).optional(),
  capabilityCatalogVersion: z.enum(entitlementCatalogVersions).optional(),
  clientVersion: z.string().min(1).max(64).optional(),
  currentRevocationEpoch: z.number().int().nonnegative().safe().optional(),
  currentSequence: z.number().int().nonnegative().safe().optional(),
  deviceFingerprint: z.string().min(8).max(180).optional(),
  licenseId: z.string().min(1).optional(),
  productId: z.literal(NEXACTCAD_PRODUCT_ID).optional(),
});

export const createSelfServiceLicenseSchema = createLicenseSchema.omit({
  features: true,
  source: true,
  userId: true,
});

export const updateLicenseFeaturesSchema = z.object({
  features: z
    .array(
      z
        .string()
        .min(1)
        .max(80)
        .refine(isKnownEntitlementCapability, "Capability não homologada."),
    )
    .max(128),
  reason: z.string().min(3).max(240),
});

export const acquireEntitlementSchema = validateLicenseSchema.extend({
  audience: z.literal(NEXACTCAD_ENTITLEMENT_AUDIENCE),
  appSlug: z.literal(NEXACTCAD_SNAPSHOT_PRODUCT),
  capabilityCatalogVersion: z.enum(entitlementCatalogVersions),
  clientVersion: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[0-9A-Za-z.+_-]+$/),
  currentRevocationEpoch: z.number().int().nonnegative().safe(),
  currentSequence: z.number().int().nonnegative().safe(),
  deviceFingerprint: z
    .string()
    .min(8)
    .max(180)
    .regex(/^[0-9A-Za-z._:-]+$/),
  productId: z.literal(NEXACTCAD_PRODUCT_ID).optional(),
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
