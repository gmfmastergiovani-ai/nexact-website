import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from '../database/database.service';
import type { PoolClient } from 'pg';

export interface AuditEvent {
  action: string;
  actorId?: string;
  correlationId?: string;
  outcome: 'success' | 'failure';
  reason?: string;
  resourceId?: string;
  resourceType: string;
}

@Injectable()
export class AuditService {
  constructor(private readonly database: DatabaseService) {}

  async recordInTransaction(client: PoolClient, event: AuditEvent): Promise<string> {
    const id = randomUUID();
    await client.query(
      `INSERT INTO audit_logs
       (id,actor_id,action,resource_type,resource_id,correlation_id,outcome,reason,occurred_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,clock_timestamp())`,
      [id,event.actorId ?? null,event.action,event.resourceType,event.resourceId ?? null,
       event.correlationId ?? randomUUID(),event.outcome,event.reason ?? null],
    );
    return id;
  }

  async record(event: AuditEvent): Promise<void> {
    await this.database.query(
      `INSERT INTO audit_logs
        (id, actor_id, action, resource_type, resource_id, correlation_id,
         outcome, reason, occurred_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())`,
      [
        randomUUID(),
        event.actorId ?? null,
        event.action,
        event.resourceType,
        event.resourceId ?? null,
        event.correlationId ?? randomUUID(),
        event.outcome,
        event.reason ?? null,
      ],
    );
  }
}
