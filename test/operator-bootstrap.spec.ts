import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { activatePilotOperators } from '../src/founders/operator-bootstrap';

const confirmation = 'ACTIVATE_CONTROLLED_PILOT_OPERATORS_2026_09_13';
const safe = {
  active_holds: 0,
  admissions_enabled: false,
  applications_enabled: false,
  capacity: 100,
  committed: 0,
  integrity: true,
  memberships: 0,
  numbers: 0,
};

describe('controlled pilot operator bootstrap', () => {
  it('activates two distinct pending identities with an audit event and no Founder mutation', async () => {
    const primaryId = randomUUID();
    const secondReviewerId = randomUUID();
    let safetyReads = 0;
    const query = vi.fn((sql: string, values?: readonly unknown[]) => {
      if (sql.startsWith('SELECT g.capacity')) {
        safetyReads += 1;
        return Promise.resolve({ rowCount: 1, rows: [safe] });
      }
      if (sql.includes('FROM users u')) {
        return Promise.resolve({
          rowCount: 2,
          rows: [
            { id: primaryId, display_name: 'Giovani Marques', status: 'pending' },
            { id: secondReviewerId, display_name: `Helo${String.fromCharCode(0xfffd)}sa`, status: 'pending' },
          ],
        });
      }
      if (sql.startsWith("UPDATE users SET status='active'")) {
        return Promise.resolve({ rowCount: 1, rows: [{ id: values?.[0], status: 'active' }] });
      }
      if (sql.startsWith('UPDATE profiles SET display_name=')) {
        return Promise.resolve({ rowCount: 1, rows: [] });
      }
      if (sql.includes('INSERT INTO audit_logs')) return Promise.resolve({ rowCount: 1, rows: [] });
      return Promise.reject(new Error(`Unexpected query: ${sql}`));
    });

    const result = await activatePilotOperators({ query } as never, {
      actorContext: 'system_context=test',
      confirmation,
      environmentId: 'nexact-platform-pilot',
      primaryId,
      secondReviewerId,
    });

    expect(result.operators).toHaveLength(2);
    expect(result.operators.every((operator) => operator.new_status === 'active')).toBe(true);
    expect(safetyReads).toBe(2);
    expect(query.mock.calls.filter(([sql]) => String(sql).includes('INSERT INTO audit_logs'))).toHaveLength(3);
    expect(result.operators.find((operator) => operator.user_id === secondReviewerId)?.display_name).toBe('Heloísa');
  });

  it('rejects the same identity for primary and second review', async () => {
    const id = randomUUID();
    await expect(
      activatePilotOperators({ query: vi.fn() } as never, {
        actorContext: 'system_context=test',
        confirmation,
        environmentId: 'nexact-platform-pilot',
        primaryId: id,
        secondReviewerId: id,
      }),
    ).rejects.toThrow('DISTINCT_OPERATORS_REQUIRED');
  });

  it('stops when Founding 100 or its flags diverge', async () => {
    const query = vi.fn().mockResolvedValue({
      rowCount: 1,
      rows: [{ ...safe, admissions_enabled: true }],
    });
    await expect(
      activatePilotOperators({ query } as never, {
        actorContext: 'system_context=test',
        confirmation,
        environmentId: 'nexact-platform-pilot',
        primaryId: randomUUID(),
        secondReviewerId: randomUUID(),
      }),
    ).rejects.toThrow('FOUNDER_SAFETY_GATE_FAILED');
  });
});
