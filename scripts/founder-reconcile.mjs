import {Pool} from 'pg';
if(!process.env.DATABASE_URL)throw Error('DATABASE_URL required');
const pool=new Pool({connectionString:process.env.DATABASE_URL});
const db=await pool.connect();
try{
 await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
 const result=(await db.query(`SELECT g.capacity,g.last_ordinal,
 (SELECT count(*)::int FROM founder_numbers) committed,
 (SELECT count(DISTINCT ordinal)::int FROM founder_numbers) unique_ordinals,
 (SELECT coalesce(max(ordinal),0)::int FROM founder_numbers) maximum_ordinal,
 (SELECT count(*)::int FROM founder_capacity_holds WHERE state='ACTIVE' AND expires_at>transaction_timestamp()) active_holds,
 (SELECT count(*)::int FROM founder_memberships) memberships,
 (SELECT count(*)::int FROM founder_memberships m LEFT JOIN founder_numbers n ON n.id=m.number_id
 LEFT JOIN founder_identity_links l ON l.membership_id=m.id
 LEFT JOIN founder_capacity_holds h ON h.id=m.hold_id LEFT JOIN founder_applications a ON a.id=m.application_id
 WHERE n.membership_id IS DISTINCT FROM m.id OR l.person_id IS DISTINCT FROM m.person_id
 OR h.state IS DISTINCT FROM 'CONSUMED' OR a.state IS DISTINCT FROM 'ADMITTED'
 OR ((m.state='CLOSED')<>(n.state='RETIRED'))
 OR NOT EXISTS(SELECT 1 FROM audit_logs e WHERE e.action='founders.admitted' AND e.resource_id=m.id)) broken_links,
 (SELECT count(*)::int FROM founder_outbox WHERE state='DEAD') dead_outbox
 FROM founder_generations g WHERE g.id='FOUNDING_100'`)).rows[0];
 if(!result)throw Error('Generation missing');
 const pass=result.last_ordinal===result.committed&&result.maximum_ordinal===result.committed&&result.unique_ordinals===result.committed&&result.memberships===result.committed&&result.broken_links===0&&result.committed+result.active_holds<=100;
 await db.query('COMMIT');console.log(JSON.stringify({status:pass?'PASS':'FAIL',...result},null,2));
 if(!pass)process.exitCode=1;
}finally{db.release();await pool.end();}
