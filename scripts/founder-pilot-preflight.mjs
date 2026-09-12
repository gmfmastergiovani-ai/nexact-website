import {Pool} from 'pg';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const local=process.env.NF05_LOCAL_REHEARSAL==='true';
const connectionString=process.env.DATABASE_URL;
if(!connectionString)throw Error('DATABASE_URL required through secure environment');
const u=new URL(connectionString);
if(!local&&(/nf04_(test|demo)/.test(u.pathname)||!process.env.PILOT_ENVIRONMENT_ID))throw Error('Candidate identity required; synthetic database forbidden');
const pool=new Pool({connectionString});const db=await pool.connect();
const checks={};
try{
 await db.query('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY');
 const roles=(await db.query(`SELECT r.rolname,r.rolsuper,r.rolcreatedb,r.rolcreaterole,r.rolreplication,r.rolbypassrls,
 r.oid=(SELECT datdba FROM pg_database WHERE datname=current_database()) db_owner,
 EXISTS(SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
 WHERE n.nspname='public' AND c.relowner=r.oid) object_owner
 FROM pg_roles r WHERE r.rolname IN(current_user,session_user) OR pg_has_role(session_user,r.oid,'MEMBER')`)).rows;
 checks.runtime_role=roles.length>0&&roles.every(r=>!r.rolsuper&&!r.rolcreatedb&&!r.rolcreaterole&&!r.rolreplication&&!r.rolbypassrls&&!r.db_owner&&!r.object_owner);
 const unsafe=(await db.query(`SELECT has_schema_privilege(current_user,'public','CREATE') create_schema,
 has_database_privilege(current_user,current_database(),'CREATE') create_db_object,
 EXISTS(SELECT 1 FROM pg_tables WHERE schemaname='public' AND tablename LIKE 'founder_%'
 AND has_table_privilege(current_user,quote_ident(schemaname)||'.'||quote_ident(tablename),'TRUNCATE')) truncate_history,
 has_table_privilege(current_user,'audit_logs','UPDATE') audit_update,
 has_table_privilege(current_user,'audit_logs','DELETE') audit_delete`)).rows[0];
 checks.minimum_privileges=Object.values(unsafe).every(x=>x===false);
 const history=(await db.query('SELECT version,checksum FROM schema_migrations ORDER BY version')).rows;
 const files=readdirSync('db/migrations').filter(f=>/^\d+_.+\.sql$/.test(f)).sort();
 checks.migrations=files.length===history.length&&files.every((f,i)=>history[i].version===f&&history[i].checksum===createHash('sha256').update(readFileSync('db/migrations/'+f)).digest('hex'));
 const g=(await db.query("SELECT * FROM founder_generations WHERE id='FOUNDING_100'")).rows[0];
 checks.generation=g?.capacity===100;
 checks.flags_off=g?.applications_enabled===false&&g?.admissions_enabled===false;
 const counts=(await db.query(`SELECT (SELECT count(*)::int FROM founder_numbers) numbers,
 (SELECT count(*)::int FROM founder_memberships) memberships,
 (SELECT count(*)::int FROM founder_capacity_holds WHERE state='ACTIVE' AND expires_at>transaction_timestamp()) holds,
 (SELECT count(*)::int FROM founder_outbox WHERE state='PENDING') pending_outbox,
 (SELECT count(*)::int FROM founder_outbox WHERE state='DEAD') dead_outbox`)).rows[0];
 if(!local)checks.empty_before_first_person=counts.numbers===0&&counts.memberships===0&&counts.holds===0&&g?.last_ordinal===0;
 await db.query('COMMIT');
 console.log(JSON.stringify({scope:local?'LOCAL_REHEARSAL_NOT_CANDIDATE':process.env.PILOT_ENVIRONMENT_ID,checks,counts,migrations:history.map(r=>r.version),status:Object.values(checks).every(Boolean)?'PASS':'FAIL'},null,2));
 if(!Object.values(checks).every(Boolean))process.exitCode=1;
}finally{db.release();await pool.end();}
