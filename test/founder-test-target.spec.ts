import { describe, expect, it } from 'vitest';
import { assertFounderTestTarget } from './support/founder-test-target';

describe('Founder destructive test target guard', () => {
  it('keeps the existing local isolated target available', () => {
    expect(() =>
      assertFounderTestTarget('postgresql://test@127.0.0.1:55441/nf04_test', {}),
    ).not.toThrow();
  });

  it('permits a named shared test database only with explicit confirmation', () => {
    const url = 'postgresql://test@db.internal:5432/pilot_founders_test';
    expect(() =>
      assertFounderTestTarget(url, {
        PILOT_ENVIRONMENT_ID: 'nexact-pilot',
        FOUNDERS_TEST_DATABASE_CONFIRMATION:
          'DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE',
      }),
    ).not.toThrow();
    expect(() => assertFounderTestTarget(url, {})).toThrow('Unsafe Founder test target');
  });

  it('refuses a candidate-shaped database even with confirmation', () => {
    expect(() =>
      assertFounderTestTarget('postgresql://test@db.internal:5432/nexact_pilot', {
        PILOT_ENVIRONMENT_ID: 'nexact-pilot',
        FOUNDERS_TEST_DATABASE_CONFIRMATION:
          'DESTROY_ISOLATED_FOUNDERS_TEST_DATABASE',
      }),
    ).toThrow('Unsafe Founder test target');
  });
});
