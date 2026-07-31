import { z } from "zod";

export const releaseChannelSchema = z.enum([
  "development",
  "preview",
  "beta",
  "stable",
]);

export const targetingRulesSchema = z
  .object({
    channels: z.array(releaseChannelSchema).optional(),
    groups: z.array(z.string().min(1)).optional(),
    licenseTypes: z.array(z.string().min(1)).optional(),
    organizations: z.array(z.string().min(1)).optional(),
    regions: z.array(z.string().min(1)).optional(),
    users: z.array(z.string().min(1)).optional(),
    version: z
      .object({
        max: z.string().min(1).optional(),
        min: z.string().min(1).optional(),
      })
      .optional(),
  })
  .strict();

export const evaluationContextSchema = z.object({
  channel: releaseChannelSchema.default("stable"),
  groups: z.array(z.string()).default([]),
  licenseType: z.string().optional(),
  organizationId: z.string().optional(),
  product: z.string().min(1),
  region: z.string().optional(),
  userId: z.string().optional(),
  version: z.string().default("0.0.0"),
});

export const createFeatureFlagSchema = z.object({
  appId: z.string().min(1),
  cacheTtlSeconds: z.number().int().min(30).max(86400).default(300),
  description: z.string().min(5).max(800),
  enabled: z.boolean().default(false),
  key: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9][a-z0-9._-]+$/),
  kind: z
    .enum(["TEMPORARY", "PERMANENT", "EXPERIMENTAL", "INTERNAL", "TEST"])
    .default("PERMANENT"),
  name: z.string().min(2).max(160),
  responsibleId: z.string().max(120).optional(),
  rolloutPercentage: z.number().int().min(0).max(100).default(100),
  rules: targetingRulesSchema.default({}),
  status: z.enum(["DRAFT", "ACTIVE", "INACTIVE", "ARCHIVED"]).default("DRAFT"),
});

export const updateFeatureFlagSchema = createFeatureFlagSchema
  .omit({ appId: true, key: true })
  .partial()
  .extend({ id: z.string().min(1) });

const jsonValueSchema: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValueSchema),
    z.record(z.string(), jsonValueSchema),
  ]),
);

export const createRemoteConfigurationSchema = z
  .object({
    appId: z.string().min(1),
    cacheTtlSeconds: z.number().int().min(30).max(86400).default(300),
    critical: z.boolean().default(false),
    description: z.string().min(5).max(800),
    enabled: z.boolean().default(true),
    key: z
      .string()
      .min(2)
      .max(120)
      .regex(/^[a-z0-9][a-z0-9._-]+$/),
    name: z.string().min(2).max(160),
    responsibleId: z.string().max(120).optional(),
    rules: targetingRulesSchema.default({}),
    value: jsonValueSchema,
    valueType: z.enum(["BOOLEAN", "NUMBER", "STRING", "LIST", "OBJECT"]),
  })
  .superRefine((input, context) => {
    const matches =
      (input.valueType === "BOOLEAN" && typeof input.value === "boolean") ||
      (input.valueType === "NUMBER" && typeof input.value === "number") ||
      (input.valueType === "STRING" && typeof input.value === "string") ||
      (input.valueType === "LIST" && Array.isArray(input.value)) ||
      (input.valueType === "OBJECT" &&
        typeof input.value === "object" &&
        input.value !== null &&
        !Array.isArray(input.value));
    if (!matches) {
      context.addIssue({
        code: "custom",
        message: "O valor não corresponde ao valueType informado.",
        path: ["value"],
      });
    }
  });

export const updateRemoteConfigurationSchema = z.object({
  cacheTtlSeconds: z.number().int().min(30).max(86400).optional(),
  critical: z.boolean().optional(),
  description: z.string().min(5).max(800).optional(),
  enabled: z.boolean().optional(),
  id: z.string().min(1),
  name: z.string().min(2).max(160).optional(),
  responsibleId: z.string().max(120).nullable().optional(),
  rules: targetingRulesSchema.optional(),
  value: jsonValueSchema.optional(),
  valueType: z
    .enum(["BOOLEAN", "NUMBER", "STRING", "LIST", "OBJECT"])
    .optional(),
});

export type EvaluationContext = z.infer<typeof evaluationContextSchema>;
export type TargetingRules = z.infer<typeof targetingRulesSchema>;
