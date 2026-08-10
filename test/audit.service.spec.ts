import { describe, expect, it, vi } from 'vitest';
import { AuditService } from '../src/audit/audit.service';
import type { DatabaseService } from '../src/database/database.service';

describe('AuditService', () => {
  it('persists a structured append-only event with a correlation id', async () => {
    const query = vi.fn<DatabaseService['query']>().mockResolvedValue({} as never);
    const service = new AuditService({ query } as unknown as DatabaseService);

    await service.record({
      action: 'auth.login',
      actorId: '3f162729-3e09-49be-bc89-a31433090c76',
      outcome: 'success',
      resourceId: '08968488-f13e-428f-955f-59abbb8ec87d',
      resourceType: 'session',
    });

    expect(query).toHaveBeenCalledOnce();
    const values = query.mock.calls[0]?.[1];
    expect(values?.[2]).toBe('auth.login');
    expect(values?.[5]).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
  });
});
