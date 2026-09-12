import 'reflect-metadata';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { afterAll,beforeAll,describe,expect,it,vi } from 'vitest';
import { DatabaseService } from '../src/database/database.service';
import type { RuntimeConfig } from '../src/config/runtime-config';
import { AuditService } from '../src/audit/audit.service';
import { FounderService, type Admission } from '../src/founders/founder.service';
import { FounderAccess, type PersonIdentityPort } from '../src/founders/founder-identity';
import { FounderOutbox } from '../src/founders/founder-outbox';

const url=process.env.FOUNDERS_TEST_DATABASE_URL;
describe.skipIf(!url)('Founder PostgreSQL integrity',()=>{
 let db:DatabaseService,audit:AuditService,svc:FounderService;
 const owner=randomUUID(),second=randomUUID(),ids=new Set<string>();
 const identity:PersonIdentityPort={resolve:id=>{
  if(!ids.has(id))return Promise.reject(Error('IDENTITY_UNAVAILABLE'));
  return Promise.resolve({personId:id,subjectId:id,verificationRef:'synthetic-only'});
 }};
 let first:Admission,firstInput:{application_id:string;hold_id:string},firstKey:string;
 let expiredInput:{application_id:string;hold_id:string};
 const k=()=>randomUUID();
 async function ready(){
  const person=randomUUID();ids.add(person);
  const app=await svc.createApplication(owner,k(),person);
  await svc.review(owner,k(),{application_id:app.application_id,outcome:'ELIGIBLE',policy_version:'test-v1',
   requirements_satisfied:true,reason:'synthetic verified',expected_version:0});
  return app;
 }
 async function candidate(){
  const a=await ready();const hold=await svc.allocate(owner,k());
  expect(hold.application_id).toBe(a.application_id);
  return {application_id:a.application_id,hold_id:hold.id};
 }
 beforeAll(async()=>{
  const u=new URL(url!);
  if(u.hostname!=='127.0.0.1'||u.port!=='55441'||u.pathname!=='/nf04_test')throw Error('Unsafe test target');
  process.env.FOUNDERS_REVIEWER_IDS=owner;process.env.FOUNDERS_ADMISSION_IDS=owner;
  process.env.FOUNDERS_OWNER_IDS=owner;process.env.FOUNDERS_SENSITIVE_IDS=second+','+owner;
  db=new DatabaseService({DATABASE_URL:url} as RuntimeConfig);
  // This reset is limited to a dedicated synthetic database validated above.
  await db.query(`TRUNCATE founder_generations CASCADE`);
  await db.query("DELETE FROM audit_logs WHERE action NOT LIKE 'founders.%'");
  await db.query("INSERT INTO founder_generations(id) VALUES ('FOUNDING_100')");
  await db.query(readFileSync('ops/founders-runtime-role.sql','utf8'));
  await db.query(`DO $$ BEGIN
   IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='nf05_test_runtime') THEN
    CREATE ROLE nf05_test_runtime LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
   END IF;
  END $$; GRANT nexact_founders_runtime TO nf05_test_runtime`);
  const runtimePassword=randomUUID();
  await db.query(`ALTER ROLE nf05_test_runtime PASSWORD '${runtimePassword}'`);
  await db.onApplicationShutdown();
  const runtimeUrl=new URL(url!);runtimeUrl.username='nf05_test_runtime';runtimeUrl.password=runtimePassword;
  db=new DatabaseService({DATABASE_URL:runtimeUrl.href} as RuntimeConfig);
  audit=new AuditService(db);svc=new FounderService(db,audit,identity,new FounderAccess());
  await svc.configure(owner,k(),{applications_enabled:true,admissions_enabled:true});
 });
 afterAll(async()=>{if(svc)await svc.configure(owner,k(),{applications_enabled:false,admissions_enabled:false});await db?.onApplicationShutdown();});
 it('T1 first Founder is 001/100',async()=>{
  firstInput=await candidate();firstKey=k();first=await svc.admit(owner,firstKey,firstInput);
  expect(first.number).toBe(1);expect(first.display).toBe('NEXACT FOUNDER · 001/100');
 });
 it('T2 second Founder is 002/100',async()=>{
  expect((await svc.admit(owner,k(),await candidate())).number).toBe(2);
 });
 it('T3 duplicate retry returns identical Founder',async()=>{
  expect(await svc.admit(owner,firstKey,firstInput)).toEqual(first);
 });
 it('T4 response lost and new service instance recovers same result',async()=>{
  const recovered=new FounderService(db,audit,identity,new FounderAccess());
  expect(await recovered.admit(owner,firstKey,firstInput)).toEqual(first);
  expect((await svc.capacity(owner)).committed).toBe(2);
 });
 it('T6 logical expired HOLD denied without scheduler',async()=>{
  const a=await ready();const hid=k();
  await db.query(`WITH t AS(SELECT clock_timestamp()-interval '49 hours' now)
   INSERT INTO founder_capacity_holds(id,generation_id,person_id,application_id,state,created_at,expires_at)
   SELECT $1,'FOUNDING_100',$2,$3,'ACTIVE',now,now+interval '48 hours' FROM t`,[hid,a.person_id,a.application_id]);
  expiredInput={application_id:a.application_id,hold_id:hid};
  await expect(svc.admit(owner,k(),expiredInput)).rejects.toThrow('HOLD_EXPIRED');
  expect((await svc.capacity(owner)).available).toBe(98);
  await svc.review(owner,k(),{application_id:a.application_id,outcome:'NOT_ELIGIBLE',policy_version:'test-v1',
   requirements_satisfied:false,reason:'finish synthetic case',expected_version:1});
 });
 it('T7 one extension only and bounded to 72h',async()=>{
  const c=await candidate();
  const h=await svc.extend(owner,k(),{hold_id:c.hold_id,hours:24,reason:'synthetic incident',expected_version:0});
  expect(new Date(h.expires_at).getTime()-new Date(h.created_at).getTime()).toBe(72*3600000);
  await expect(svc.extend(owner,k(),{hold_id:c.hold_id,hours:1,reason:'second attempt',expected_version:1})).rejects.toThrow('HOLD_EXTENSION_INVALID');
  await svc.admit(owner,k(),c);
 });
 it('T8 RETIRED reuse impossible; closure requires independent approval',async()=>{
  const a=await svc.requestTransition(owner,k(),{membership_id:first.membership_id,action:'CLOSE',reason:'synthetic close',expected_version:0});
  await expect(svc.approve(owner,k(),a.action_id)).rejects.toThrow('SECOND_REVIEW_REQUIRED');
  await svc.approve(second,k(),a.action_id);
  await expect(db.query("UPDATE founder_numbers SET state='ASSIGNED' WHERE membership_id=$1",[first.membership_id])).rejects.toThrow('NUMBER_IMMUTABLE');
  await expect(db.query("DELETE FROM founder_numbers WHERE membership_id=$1",[first.membership_id])).rejects.toThrow('permission denied for table founder_numbers');
  expect((await svc.capacity(owner)).committed).toBe(3);
 });
 it('T9 CLOSED reactivation denied in service and DB',async()=>{
  await expect(svc.requestTransition(owner,k(),{membership_id:first.membership_id,action:'RESTORE',reason:'invalid restoration',expected_version:1})).rejects.toThrow('INVALID_STATE_TRANSITION');
  await expect(db.query("UPDATE founder_memberships SET state='ACTIVE' WHERE id=$1",[first.membership_id])).rejects.toThrow('MEMBERSHIP_IMMUTABLE');
 });
 it('T10 same person cannot receive second admission',async()=>{
  await expect(svc.admit(owner,k(),firstInput)).rejects.toThrow('ALREADY_ADMITTED');
  await expect(svc.createApplication(owner,k(),first.person_id)).rejects.toThrow('PERSON_ALREADY_APPLIED');
 });
 it('T13 critical audit failure rolls entire admission back',async()=>{
  const c=await candidate();const before=await svc.capacity(owner);
  const fault=vi.spyOn(audit,'recordInTransaction').mockRejectedValueOnce(Error('AUDIT_UNAVAILABLE'));
  await expect(svc.admit(owner,k(),c)).rejects.toThrow('AUDIT_UNAVAILABLE');
  fault.mockRestore();
  expect((await svc.capacity(owner)).committed).toBe(before.committed);
  expect((await db.query<{state:string}>('SELECT state FROM founder_capacity_holds WHERE id=$1',[c.hold_id])).rows[0]!.state).toBe('ACTIVE');
  await svc.admit(owner,k(),c);
 });
 it('fingerprint conflict and cross subject rejected',async()=>{
  await expect(svc.admit(owner,firstKey,expiredInput)).rejects.toThrow('IDEMPOTENCY_CONFLICT');
  await expect(svc.admit(randomUUID(),k(),firstInput,true)).rejects.toThrow('SUBJECT_MISMATCH');
 });
 it('outbox transport failure does not revert membership; retry stable event',async()=>{
  const worker=new FounderOutbox(db);
  const log=vi.spyOn((await import('@nestjs/common')).Logger.prototype,'warn');
  await worker.dispatch(()=>Promise.reject(Error('MAIL_DOWN')));
  expect(log).toHaveBeenCalledWith(expect.objectContaining({event:'founders.outbox.delivery.failed'}));
  log.mockRestore();
  const row=(await db.query<{event_id:string;state:string;attempts:number}>("SELECT * FROM founder_outbox ORDER BY next_attempt_at DESC LIMIT 1")).rows[0]!;
  expect(row.state).toBe('PENDING');expect(row.attempts).toBe(1);
  await db.query('UPDATE founder_outbox SET next_attempt_at=clock_timestamp()');
  const delivered:string[]=[];
  await worker.dispatch(e=>{delivered.push(e.event_id);return Promise.resolve();});
  expect(delivered).toHaveLength(1);expect((await svc.capacity(owner)).committed).toBe(4);
 });
 it('identity unavailable blocks new application',async()=>{
  await expect(svc.createApplication(owner,k(),randomUUID())).rejects.toThrow('IDENTITY_UNAVAILABLE');
 });
 it('pause preserves holds and members',async()=>{
  const c=await candidate();
  await svc.configure(owner,k(),{applications_enabled:true,admissions_enabled:false});
  await expect(svc.admit(owner,k(),c)).rejects.toThrow('ADMISSIONS_DISABLED');
  expect((await svc.capacity(owner)).active_holds).toBe(1);
  await svc.configure(owner,k(),{applications_enabled:true,admissions_enabled:true});
  await svc.admit(owner,k(),c);
 });
 it('T5 last-position race allows exactly one commit',async()=>{
  while((await svc.capacity(owner)).committed<99)await svc.admit(owner,k(),await candidate());
  const a=await ready();await ready();
  const reservations=await Promise.allSettled([svc.allocate(owner,k()),svc.allocate(owner,k())]);
  expect(reservations.filter(r=>r.status==='fulfilled')).toHaveLength(1);
  const win=reservations.find(r=>r.status==='fulfilled')!;
  if(win.status!=='fulfilled')throw Error('No winner');
  expect(win.value.application_id).toBe(a.application_id);
  const results=await Promise.allSettled([
    svc.admit(owner,k(),{application_id:a.application_id,hold_id:win.value.id}),
    svc.admit(owner,k(),{application_id:a.application_id,hold_id:win.value.id}),
  ]);
  expect(results.filter(r=>r.status==='fulfilled')).toHaveLength(1);
  expect((await svc.capacity(owner)).committed).toBe(100);
 },120000);
 it('T11 capacity never negative and includes RETIRED',async()=>{
  const c=await svc.capacity(owner);
  expect(c.available).toBe(0);expect(c.active_holds).toBe(0);expect(c.integrity).toBe(true);
  expect((await db.query<{n:number}>('SELECT count(DISTINCT ordinal)::int n FROM founder_numbers')).rows[0]!.n).toBe(100);
 });
 it('T12 101st admission and ordinal denied',async()=>{
  await expect(svc.allocate(owner,k())).rejects.toThrow('ADMISSIONS_DISABLED');
  await expect(db.query(`INSERT INTO founder_numbers(id,generation_id,ordinal,membership_id,original_person_id,state)
   VALUES($1,'FOUNDING_100',101,$2,$3,'ASSIGNED')`,[k(),k(),k()])).rejects.toThrow();
 });
 it('NF05 runtime cannot DDL, truncate history or alter audit',async()=>{
  const r=(await db.query<{safe:boolean}>(`SELECT NOT rolsuper AND NOT rolcreatedb AND NOT rolcreaterole
   AND NOT rolbypassrls AND oid<>(SELECT datdba FROM pg_database WHERE datname=current_database()) safe
   FROM pg_roles WHERE rolname=current_user`)).rows[0]!;
  expect(r.safe).toBe(true);
  await expect(db.query('CREATE TABLE nf05_forbidden(id int)')).rejects.toThrow();
  await expect(db.query('TRUNCATE founder_numbers CASCADE')).rejects.toThrow();
  await expect(db.query("UPDATE audit_logs SET reason='tampered' WHERE false")).rejects.toThrow();
  await expect(db.query('DELETE FROM founder_numbers WHERE false')).rejects.toThrow();
 });});
