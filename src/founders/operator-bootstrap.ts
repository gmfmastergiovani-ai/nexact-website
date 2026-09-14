import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { z } from 'zod';

const uuid = z.uuid();
const PILOT = 'nexact-platform-pilot';
const CONFIRMATION = 'ACTIVATE_CONTROLLED_PILOT_OPERATORS_2026_09_13';

type PilotState = {
  active_holds: number;
  admissions_enabled: boolean;
  applications_enabled: boolean;
  capacity: number;
  committed: number;
  integrity: boolean;
  memberships: number;
  numbers: number;
};

type OperatorRow = {
  display_name: string | null;
  id: string;
  status: string;
};

export type OperatorBootstrapInput = {
  actorContext: string;
  confirmation: string | undefined;
  environmentId: string | undefined;
  primaryId: string;
  secondReviewerId: string;
};

const pilotStateSql = `SELECT g.capacity,
  (SELECT count(*)::int FROM founder_numbers WHERE generation_id=g.id) committed,
  (SELECT count(*)::int FROM founder_numbers WHERE generation_id=g.id) numbers,
  (SELECT count(*)::int FROM founder_memberships WHERE generation_id=g.id) memberships,
  (SELECT count(*)::int FROM founder_capacity_holds WHERE generation_id=g.id
    AND state='ACTIVE' AND expires_at>transaction_timestamp()) active_holds,
  g.applications_enabled,g.admissions_enabled,
  (g.capacity=100 AND g.last_ordinal=0
    AND (SELECT count(*) FROM founder_numbers WHERE generation_id=g.id)=0
    AND (SELECT count(*) FROM founder_memberships WHERE generation_id=g.id)=0
    AND (SELECT count(*) FROM founder_capacity_holds WHERE generation_id=g.id
      AND state='ACTIVE' AND expires_at>transaction_timestamp())=0) integrity
  FROM founder_generations g WHERE g.id='FOUNDING_100' FOR UPDATE`;

function assertSafeState(state: PilotState | undefined): asserts state is PilotState {
  if (
    !state ||
    state.capacity !== 100 ||
    state.committed !== 0 ||
    state.numbers !== 0 ||
    state.memberships !== 0 ||
    state.active_holds !== 0 ||
    state.applications_enabled ||
    state.admissions_enabled ||
    !state.integrity
  ) {
    throw new Error('FOUNDER_SAFETY_GATE_FAILED');
  }
}

export async function activatePilotOperators(
  client: Pick<PoolClient, 'query'>,
  input: OperatorBootstrapInput,
) {
  if (input.environmentId !== PILOT || input.confirmation !== CONFIRMATION) {
    throw new Error('OPERATOR_BOOTSTRAP_CONFIRMATION_REQUIRED');
  }
  const primaryId = uuid.parse(input.primaryId);
  const secondReviewerId = uuid.parse(input.secondReviewerId);
  if (primaryId === secondReviewerId) throw new Error('DISTINCT_OPERATORS_REQUIRED');

  const before = (await client.query<PilotState>(pilotStateSql)).rows[0];
  assertSafeState(before);

  const users = await client.query<OperatorRow>(
    `SELECT u.id,p.display_name,u.status FROM users u
     LEFT JOIN profiles p ON p.user_id=u.id
     WHERE u.id=ANY($1::uuid[]) FOR UPDATE OF u`,
    [[primaryId, secondReviewerId]],
  );
  if (users.rows.length !== 2) throw new Error('OPERATOR_ACCOUNT_NOT_FOUND');

  const expected = new Map([
    [primaryId, 'Giovani Marques'],
    [secondReviewerId, 'Heloísa'],
  ]);
  const corruptedHeloisa = `Helo${String.fromCharCode(0xfffd)}sa`;
  const correlationId = randomUUID();
  const results = [];
  for (const user of users.rows) {
    const expectedName = expected.get(user.id)!;
    if (user.display_name !== expectedName) {
      if (user.id !== secondReviewerId || user.display_name !== corruptedHeloisa) {
        throw new Error('OPERATOR_IDENTITY_MISMATCH');
      }
      await client.query(
        `UPDATE profiles SET display_name=$2,updated_at=clock_timestamp()
         WHERE user_id=$1 AND display_name=$3`,
        [user.id, expectedName, corruptedHeloisa],
      );
      await client.query(
        `INSERT INTO audit_logs
         (id,actor_id,action,resource_type,resource_id,correlation_id,outcome,reason,
          before_state,after_state,occurred_at)
         VALUES($1,NULL,'profile.display_name.corrected','profile',$2,$3,'success',$4,$5::jsonb,$6::jsonb,clock_timestamp())`,
        [
          randomUUID(),
          user.id,
          correlationId,
          input.actorContext,
          JSON.stringify({ display_name: corruptedHeloisa }),
          JSON.stringify({ display_name: expectedName }),
        ],
      );
      user.display_name = expectedName;
    }
    if (!['pending', 'active'].includes(user.status)) {
      throw new Error('OPERATOR_STATUS_NOT_ACTIVATABLE');
    }
    const previousStatus = user.status;
    if (previousStatus === 'pending') {
      const updated = await client.query<OperatorRow>(
        `UPDATE users SET status='active',updated_at=clock_timestamp()
         WHERE id=$1 AND status='pending' RETURNING id,status`,
        [user.id],
      );
      if (updated.rowCount !== 1) throw new Error('OPERATOR_ACTIVATION_RACE');
      const auditId = randomUUID();
      await client.query(
        `INSERT INTO audit_logs
         (id,actor_id,action,resource_type,resource_id,correlation_id,outcome,reason,
          before_state,after_state,occurred_at)
         VALUES($1,NULL,'auth.user.activated','user',$2,$3,'success',$4,$5::jsonb,$6::jsonb,clock_timestamp())`,
        [
          auditId,
          user.id,
          correlationId,
          input.actorContext,
          JSON.stringify({ status: previousStatus }),
          JSON.stringify({ status: 'active' }),
        ],
      );
      results.push({
        audit_id: auditId,
        display_name: user.display_name,
        new_status: 'active',
        previous_status: previousStatus,
        user_id: user.id,
      });
    } else {
      results.push({
        audit_id: null,
        display_name: user.display_name,
        new_status: 'active',
        previous_status: previousStatus,
        user_id: user.id,
      });
    }
  }

  const after = (await client.query<PilotState>(pilotStateSql)).rows[0];
  assertSafeState(after);
  return { operators: results, safety: after };
}
