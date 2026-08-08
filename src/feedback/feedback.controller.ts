import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentAuth, type AuthContext } from '../auth/auth-context';
import { DatabaseService } from '../database/database.service';

const feedbackSchema = z
  .object({
    product_id: z.uuid(),
    version: z.string().max(50).optional(),
    category: z.enum(['bug', 'improvement', 'question', 'praise']),
    message: z.string().trim().min(1).max(10_000),
  })
  .strict();

const idempotencySchema = z.string().min(16).max(150);

@Controller('feedbacks')
@UseGuards(AccessTokenGuard)
export class FeedbackController {
  constructor(private readonly database: DatabaseService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyKey: unknown,
    @CurrentAuth() context: AuthContext,
  ): Promise<{ id: string; status: 'received' }> {
    const input = feedbackSchema.parse(body);
    idempotencySchema.parse(idempotencyKey);
    const id = randomUUID();
    await this.database.query(
      `INSERT INTO feedbacks
        (id, user_id, product_id, category, priority, status, message,
         created_at, updated_at)
       VALUES ($1, $2, $3, $4, NULL, 'received', $5, NOW(), NOW())`,
      [id, context.userId, input.product_id, input.category, input.message],
    );
    return { id, status: 'received' };
  }
}
