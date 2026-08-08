import { z } from 'zod';

export const registerSchema = z
  .object({
    email: z.email().max(320),
    password: z.string().min(12).max(128),
    display_name: z.string().trim().min(1).max(150).optional(),
    locale: z.string().min(2).max(35).default('pt-BR'),
    country_code: z.string().regex(/^[A-Z]{2}$/).optional(),
    terms_version: z.string().min(1).max(50),
    privacy_version: z.string().min(1).max(50),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z.email().max(320),
    password: z.string().min(1).max(128),
    device_id: z.uuid().optional(),
  })
  .strict();

export const refreshSchema = z
  .object({ refresh_token: z.string().min(32).max(512) })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
