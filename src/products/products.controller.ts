import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { DatabaseService } from '../database/database.service';

interface ProductRow {
  id: string;
  key: string;
  public_name: string;
  status: string;
}

const querySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.uuid().optional(),
});

@Controller('products')
@UseGuards(AccessTokenGuard)
export class ProductsController {
  constructor(private readonly database: DatabaseService) {}

  @Get()
  async list(@Query() query: unknown) {
    const input = querySchema.parse(query);
    const result = await this.database.query<ProductRow>(
      `SELECT id, key, public_name, status
         FROM products
        WHERE status = 'active' AND ($1::uuid IS NULL OR id > $1)
        ORDER BY id ASC LIMIT $2`,
      [input.cursor ?? null, input.limit + 1],
    );
    const hasNext = result.rows.length > input.limit;
    const data = result.rows.slice(0, input.limit);
    return {
      data,
      meta: { next_cursor: hasNext ? data.at(-1)?.id ?? null : null },
    };
  }
}
