import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import type { FeedbackInput } from './feedback.schemas';

export interface FeedbackAccepted {
  id: string;
  status: 'received';
}

@Injectable()
export class FeedbackRepository {
  constructor(private readonly database: DatabaseService) {}

  createIdempotently(input: {
    feedback: FeedbackInput;
    idempotencyKey: string;
    requestHash: string;
    ttlSeconds: number;
    userId: string;
  }): Promise<FeedbackAccepted> {
    return this.database.transaction(async (client) => {
      const scope = `feedback:${input.userId}`;
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [
        `${scope}:${input.idempotencyKey}`,
      ]);
      await client.query(
        `DELETE FROM idempotency_records
          WHERE scope = $1 AND key = $2 AND expires_at <= NOW()`,
        [scope, input.idempotencyKey],
      );
      const existing = await client.query<{
        request_hash: string;
        response_body: FeedbackAccepted;
      }>(
        `SELECT request_hash, response_body
           FROM idempotency_records
          WHERE scope = $1 AND key = $2`,
        [scope, input.idempotencyKey],
      );
      const record = existing.rows[0];
      if (record) {
        if (record.request_hash !== input.requestHash) {
          throw new ConflictException(
            'Idempotency key was already used with a different request',
          );
        }
        return record.response_body;
      }

      const response: FeedbackAccepted = { id: randomUUID(), status: 'received' };
      await client.query(
        `INSERT INTO feedbacks
          (id, user_id, product_id, category, priority, status, message, client_version,
           created_at, updated_at)
         VALUES ($1, $2, $3, $4, NULL, 'received', $5, $6, NOW(), NOW())`,
        [
          response.id,
          input.userId,
          input.feedback.product_id,
          input.feedback.category,
          input.feedback.message,
          input.feedback.version ?? null,
        ],
      );
      await client.query(
        `INSERT INTO idempotency_records
          (scope, key, request_hash, response_status, response_body,
           created_at, expires_at)
         VALUES ($1, $2, $3, 202, $4::jsonb, NOW(),
                 NOW() + ($5 * INTERVAL '1 second'))`,
        [
          scope,
          input.idempotencyKey,
          input.requestHash,
          JSON.stringify(response),
          input.ttlSeconds,
        ],
      );
      return response;
    });
  }
}
