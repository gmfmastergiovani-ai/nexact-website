import {
  Body,
  Controller,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentAuth, type AuthContext } from '../auth/auth-context';
import { idempotencySchema, feedbackSchema } from './feedback.schemas';
import { FeedbackService } from './feedback.service';

@Controller('feedbacks')
@UseGuards(AccessTokenGuard)
export class FeedbackController {
  constructor(private readonly feedback: FeedbackService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @Body() body: unknown,
    @Headers('idempotency-key') idempotencyKey: unknown,
    @CurrentAuth() context: AuthContext,
  ) {
    const input = feedbackSchema.parse(body);
    const key = idempotencySchema.parse(idempotencyKey);
    return this.feedback.create(
      context.userId,
      key,
      input,
    );
  }
}
