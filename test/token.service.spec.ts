import { generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import type { RuntimeConfig } from '../src/config/runtime-config';
import { TokenService } from '../src/auth/token.service';

function config(): RuntimeConfig {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  return {
    NODE_ENV: 'test',
    APP_ENV: 'test',
    DATABASE_ENVIRONMENT: 'test',
    PORT: 3000,
    DATABASE_URL: 'postgresql://user:password@localhost:5432/test',
    JWT_ISSUER: 'https://id.test.nexact.example',
    JWT_AUDIENCE: 'nexact-api',
    JWT_KEY_ID: 'test-ed25519-1',
    JWT_PRIVATE_KEY_BASE64: privateKey
      .export({ format: 'der', type: 'pkcs8' })
      .toString('base64'),
    JWT_PUBLIC_KEY_BASE64: publicKey
      .export({ format: 'der', type: 'spki' })
      .toString('base64'),
    PASSWORD_PEPPER: 'p'.repeat(32),
    ACCESS_TOKEN_TTL_SECONDS: 900,
    REFRESH_TOKEN_TTL_SECONDS: 2_592_000,
    LOGIN_MAX_ATTEMPTS: 5,
    LOGIN_WINDOW_SECONDS: 900,
    LOGIN_BLOCK_SECONDS: 900,
    IDEMPOTENCY_TTL_SECONDS: 86_400,
  };
}

describe('TokenService', () => {
  it('issues and verifies an EdDSA access token', () => {
    const service = new TokenService(config());
    const token = service.issueAccessToken(
      '56e8900b-8d64-46f6-8c64-ed7abf412555',
      'a2c118f1-0568-40e5-a567-617656995687',
    );
    const claims = service.verifyAccessToken(token);
    expect(claims.sub).toBe('56e8900b-8d64-46f6-8c64-ed7abf412555');
  });

  it('rejects a modified token', () => {
    const service = new TokenService(config());
    const token = service.issueAccessToken('user', 'session');
    expect(() => service.verifyAccessToken(`${token.slice(0, -1)}x`)).toThrow();
  });

  it('never stores a raw refresh token representation', () => {
    const service = new TokenService(config());
    const token = service.issueRefreshToken();
    const digest = service.hashRefreshToken(token);
    expect(digest).toMatch(/^[a-f0-9]{64}$/);
    expect(digest).not.toContain(token);
  });
});
