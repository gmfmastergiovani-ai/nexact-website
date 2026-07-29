import { z } from "zod";

import { emailSchema } from "@/server/validation/schemas";

const passwordSchema = z
  .string()
  .min(8)
  .max(128)
  .regex(/[a-z]/, "A senha deve conter letra minúscula.")
  .regex(/[A-Z]/, "A senha deve conter letra maiúscula.")
  .regex(/[0-9]/, "A senha deve conter número.");

export const nexactIdRegisterSchema = z.object({
  companyName: z.string().min(2).max(140).optional(),
  email: emailSchema,
  fullName: z.string().min(2).max(120),
  password: passwordSchema,
});

export const nexactIdLoginSchema = z.object({
  device: z
    .object({
      appId: z.string().min(1).optional(),
      appSlug: z.string().min(1).max(120).optional(),
      appVersion: z.string().min(1).max(80).optional(),
      fingerprint: z.string().min(8).max(180).optional(),
      licenseId: z.string().min(1).optional(),
      metadata: z.record(z.string(), z.unknown()).optional(),
      name: z.string().min(2).max(120).optional(),
      platform: z
        .enum(["ANDROID", "IOS", "WEB", "WINDOWS", "MACOS", "LINUX"])
        .optional(),
    })
    .optional(),
  email: emailSchema,
  password: z.string().min(8).max(128),
});

export const nexactIdRefreshSchema = z.object({
  refreshToken: z.string().min(32),
});

export const nexactIdLogoutSchema = z.object({
  allSessions: z.boolean().optional(),
  refreshToken: z.string().min(32).optional(),
  sessionId: z.string().min(1).optional(),
});

export const nexactIdForgotPasswordSchema = z.object({
  email: emailSchema,
});

export const nexactIdResetPasswordSchema = z.object({
  newPassword: passwordSchema,
  token: z.string().min(32),
});

export const nexactIdChangePasswordSchema = z.object({
  currentPassword: z.string().min(8).max(128),
  newPassword: passwordSchema,
});

export const nexactIdVerifyEmailSchema = z.object({
  token: z.string().min(32),
});
