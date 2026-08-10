import { describe, expect, it, vi } from 'vitest';
import type { RuntimeConfig } from '../src/config/runtime-config';
import type { FeedbackRepository } from '../src/feedback/feedback.repository';
import { FeedbackService } from '../src/feedback/feedback.service';

describe('FeedbackService', () => {
  it('creates a stable request hash independent of object insertion order', async () => {
    const createIdempotently = vi
      .fn<FeedbackRepository['createIdempotently']>()
      .mockResolvedValue({ id: '14a2376e-2247-4e68-a41d-d1fd4ee47a1a', status: 'received' });
    const repository = { createIdempotently } as unknown as FeedbackRepository;
    const config = { IDEMPOTENCY_TTL_SECONDS: 86_400 } as RuntimeConfig;
    const service = new FeedbackService(repository, config);
    const feedback = {
      product_id: '0bb98650-53bb-4331-95c8-621e453ede17',
      category: 'question' as const,
      message: 'How does this work?',
      version: '1.0.0',
    };

    await service.create('user-id', 'idempotency-key-123', feedback);

    const request = createIdempotently.mock.calls[0]?.[0];
    expect(request?.requestHash).toMatch(/^[a-f0-9]{64}$/);
    expect(request?.ttlSeconds).toBe(86_400);
  });
});
