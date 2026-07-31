import { z } from "zod";

const jsonValue: z.ZodType<unknown> = z.lazy(() =>
  z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(jsonValue),
    z.record(z.string(), jsonValue),
  ]),
);

export const syncPullSchema = z.object({
  cursor: z.iso.datetime().optional(),
  limit: z.coerce.number().int().min(1).max(500).default(200),
  product: z.string().min(1),
});

export const syncMutationSchema = z.object({
  baseVersion: z.number().int().min(0),
  clientMutationId: z.string().min(8).max(160),
  collection: z
    .string()
    .min(1)
    .max(100)
    .regex(/^[a-z0-9._-]+$/),
  data: jsonValue,
  deleted: z.boolean().optional(),
  id: z.string().min(1).max(160),
  updatedAt: z.iso.datetime(),
  version: z.number().int().min(0),
});

export const syncPushSchema = z.object({
  mutations: z.array(syncMutationSchema).min(1).max(100),
  product: z.string().min(1),
});
