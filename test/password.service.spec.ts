import { describe, expect, it } from 'vitest';
import type { RuntimeConfig } from '../src/config/runtime-config';
import { PasswordService } from '../src/auth/password.service';

const config = {
  PASSWORD_PEPPER: 'test-pepper-that-is-at-least-32-characters',
} as RuntimeConfig;

describe('PasswordService', () => {
  it('hashes passwords with Argon2id and verifies them', async () => {
    const service = new PasswordService(config);
    const digest = await service.hash('a strong passphrase');
    expect(digest).toContain('$argon2id$');
    await expect(service.verify(digest, 'a strong passphrase')).resolves.toBe(true);
    await expect(service.verify(digest, 'wrong passphrase')).resolves.toBe(false);
  });
});
