import { z } from "zod";

export const emailSchema = z.string().email().max(254);

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const registerSchema = loginSchema.extend({
  fullName: z.string().min(2).max(120),
});

export const feedbackSchema = z.object({
  appId: z.string().min(1).optional(),
  description: z.string().min(10).max(5000),
  title: z.string().min(3).max(160),
});

export const userUpdateSchema = z.object({
  avatarUrl: z.string().url().optional().nullable(),
  fullName: z.string().min(2).max(120).optional(),
});
