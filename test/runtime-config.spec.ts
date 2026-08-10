import { describe, expect, it } from 'vitest';
import { parseRuntimeConfig } from '../src/config/runtime-config';

const validEnvironment = {
  NODE_ENV: 'test',
  APP_ENV: 'test',
  DATABASE_ENVIRONMENT: 'test',
  PORT: '3000',
  DATABASE_URL: 'postgresql://user:password@localhost:5432/nexact_test',
  JWT_ISSUER: 'https://id.test.nexact.example',
  JWT_AUDIENCE: 'nexact-api',
  JWT_KEY_ID: 'test-ed25519-1',
  JWT_PRIVATE_KEY_BASE64: 'private-key-placeholder',
  JWT_PUBLIC_KEY_BASE64: 'public-key-placeholder',
  PASSWORD_PEPPER: 'a'.repeat(32),
};

describe('parseRuntimeConfig', () => {
  it('accepts a safe non-production environment', () => {
    expect(parseRuntimeConfig(validEnvironment).APP_ENV).toBe('test');
  });

  it('rejects cross-environment database access', () => {
    expect(() =>
      parseRuntimeConfig({ ...validEnvironment, DATABASE_ENVIRONMENT: 'production' }),
    ).toThrow();
  });

  it('requires an explicit production confirmation', () => {
    expect(() =>
      parseRuntimeConfig({
        ...validEnvironment,
        NODE_ENV: 'production',
        APP_ENV: 'production',
        DATABASE_ENVIRONMENT: 'production',
      }),
    ).toThrow();
  });
});
