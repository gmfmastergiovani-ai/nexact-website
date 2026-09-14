import { Pool } from 'pg';
import { activatePilotOperators } from '../dist/founders/operator-bootstrap.js';

const [primaryId, secondReviewerId] = process.argv.slice(2);
if (!primaryId || !secondReviewerId) {
  throw new Error('Usage: pnpm founders:activate-operators <primary-user-id> <second-reviewer-user-id>');
}
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL required through secure environment');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();
try {
  await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
  const result = await activatePilotOperators(client, {
    actorContext: 'system_context=railway-console;human_decision=FOUNDERS-OPS-01',
    confirmation: process.env.FOUNDERS_OPERATOR_BOOTSTRAP_CONFIRMATION,
    environmentId: process.env.PILOT_ENVIRONMENT_ID,
    primaryId,
    secondReviewerId,
  });
  await client.query('COMMIT');
  process.stdout.write(`${JSON.stringify({ status: 'PASS', ...result }, null, 2)}\n`);
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  client.release();
  await pool.end();
}
