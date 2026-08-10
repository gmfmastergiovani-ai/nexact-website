import { z } from 'zod';

export const feedbackSchema = z
  .object({
    product_id: z.uuid(),
    version: z.string().max(50).optional(),
    category: z.enum(['bug', 'improvement', 'question', 'praise']),
    message: z.string().trim().min(1).max(10_000),
  })
  .strict();

export const idempotencySchema = z.string().min(16).max(150);
export type FeedbackInput = z.infer<typeof feedbackSchema>;
