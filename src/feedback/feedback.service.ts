import { Inject, Injectable } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { RUNTIME_CONFIG, type RuntimeConfig } from '../config/runtime-config';
import { FeedbackRepository } from './feedback.repository';
import type { FeedbackInput } from './feedback.schemas';

@Injectable()
export class FeedbackService {
  constructor(
    private readonly repository: FeedbackRepository,
    @Inject(RUNTIME_CONFIG) private readonly config: RuntimeConfig,
  ) {}

  create(
    userId: string,
    idempotencyKey: string,
    feedback: FeedbackInput,
  ) {
    const requestHash = createHash('sha256')
      .update(
        JSON.stringify({
          category: feedback.category,
          message: feedback.message,
          product_id: feedback.product_id,
          version: feedback.version ?? null,
        }),
      )
      .digest('hex');
    return this.repository.createIdempotently({
      feedback,
      idempotencyKey,
      requestHash,
      ttlSeconds: this.config.IDEMPOTENCY_TTL_SECONDS,
      userId,
    });
  }
}
