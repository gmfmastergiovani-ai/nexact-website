import { z } from 'zod';

const environmentSchema = z.enum(['development', 'test', 'staging', 'production']);

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    APP_ENV: environmentSchema.default('development'),
    DATABASE_ENVIRONMENT: environmentSchema.default('development'),
    PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
    DATABASE_URL: z.string().url().startsWith('postgresql://'),
    JWT_ISSUER: z.string().url(),
    JWT_AUDIENCE: z.string().min(1),
    JWT_PRIVATE_KEY_BASE64: z.string().min(1),
    JWT_PUBLIC_KEY_BASE64: z.string().min(1),
    PASSWORD_PEPPER: z.string().min(32),
    ACCESS_TOKEN_TTL_SECONDS: z.coerce.number().int().min(60).max(3_600).default(900),
    REFRESH_TOKEN_TTL_SECONDS: z.coerce
      .number()
      .int()
      .min(3_600)
      .max(31_536_000)
      .default(2_592_000),
    PRODUCTION_CONFIRMATION: z.string().optional(),
  })
  .superRefine((value, context) => {
    if (value.APP_ENV !== value.DATABASE_ENVIRONMENT) {
      context.addIssue({
        code: 'custom',
        path: ['DATABASE_ENVIRONMENT'],
        message: 'must match APP_ENV',
      });
    }

    if (
      value.APP_ENV === 'production' &&
      value.PRODUCTION_CONFIRMATION !== 'NEXACT_PRODUCTION'
    ) {
      context.addIssue({
        code: 'custom',
        path: ['PRODUCTION_CONFIRMATION'],
        message: 'must be NEXACT_PRODUCTION in production',
      });
    }
  });

export type RuntimeConfig = z.infer<typeof schema>;
export const RUNTIME_CONFIG = Symbol('RUNTIME_CONFIG');

export function parseRuntimeConfig(
  environment: NodeJS.ProcessEnv = process.env,
): RuntimeConfig {
  return schema.parse(environment);
}
