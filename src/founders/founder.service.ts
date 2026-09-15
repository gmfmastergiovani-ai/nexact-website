import { ConflictException, ForbiddenException, Inject, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { DatabaseService } from '../database/database.service';
import { AuditService } from '../audit/audit.service';
import { FounderAccess, PERSON_IDENTITY, type PersonIdentityPort } from './founder-identity';

type App = {id:string;person_id:string;auth_subject:string;state:string;version:number;requirements_satisfied:boolean;ready_for_admission_at:Date|null};
type Hold = {id:string;person_id:string;application_id:string;state:string;created_at:Date;expires_at:Date;renewal_count:number;version:number};
type Generation = {last_ordinal:number;state:string;applications_enabled:boolean;admissions_enabled:boolean};
type MembershipResolution = {email:string;founder_membership:{id:string;state:string;founder_since:string;ordinal:number}[];is_founder:boolean};
export type Admission = {membership_id:string;person_id:string;number:number;display:string;founder_since:string;state:string};
const G='FOUNDING_100';
function conflict(code:string):never {throw new ConflictException(code);}

@Injectable()
export class FounderService {
  private readonly logger=new Logger(FounderService.name);
  constructor(private readonly db:DatabaseService, private readonly audit:AuditService,
    @Inject(PERSON_IDENTITY) private readonly identity:PersonIdentityPort,
    private readonly access:FounderAccess) {}

  private async run<T>(actor:string,key:string,operation:string,input:unknown,
    work:(tx:PoolClient,g:Generation)=>Promise<T>):Promise<T> {
    const fingerprint=createHash('sha256').update(JSON.stringify(input)).digest('hex');
    try {
      return await this.db.transaction(async tx=>{
        const g=(await tx.query<Generation>('SELECT * FROM founder_generations WHERE id=$1 FOR UPDATE',[G])).rows[0];
        if(!g) throw new NotFoundException('GENERATION_NOT_CONFIGURED');
        const old=(await tx.query<{fingerprint:string;result:T}>(`SELECT fingerprint,result FROM founder_idempotency_records
          WHERE generation_id=$1 AND operation=$2 AND subject=$3 AND key=$4`,[G,operation,actor,key])).rows[0];
        if(old){if(old.fingerprint!==fingerprint)conflict('IDEMPOTENCY_CONFLICT');
          this.logger.log({event:'founders.idempotency.replay',operation});return old.result;}
        const result=await work(tx,g);
        await tx.query(`INSERT INTO founder_idempotency_records(generation_id,operation,subject,key,fingerprint,status,result)
          VALUES($1,$2,$3,$4,$5,'SUCCEEDED',$6::jsonb)`,[G,operation,actor,key,fingerprint,JSON.stringify(result)]);
        return result;
      });
    }catch(error){this.logger.warn({event:'founders.operation.failed',operation,
      code:error instanceof ConflictException?error.message:'OPERATION_FAILED'});throw error;}
  }
  private async event(tx:PoolClient,actor:string,action:string,id:string,reason:string):Promise<string>{
    try{return await this.audit.recordInTransaction(tx,{action:'founders.'+action,actorId:actor,
      resourceId:id,resourceType:'founders',correlationId:randomUUID(),outcome:'success',reason});}
    catch(error){this.logger.error({event:'founders.audit.failure',action});throw error;}
  }
  private async expire(tx:PoolClient,actor:string):Promise<void>{
    const expired=await tx.query<{id:string}>(`UPDATE founder_capacity_holds SET state='EXPIRED',version=version+1
      WHERE generation_id=$1 AND state='ACTIVE' AND expires_at<=clock_timestamp() RETURNING id`,[G]);
    for(const h of expired.rows)await this.event(tx,actor,'hold.expired',h.id,'logical expiry materialized');
  }
  private async counts(tx:PoolClient){
    const row=(await tx.query<{a:number;h:number;hi:number}>(`SELECT
      (SELECT count(*)::int FROM founder_numbers WHERE generation_id=$1) a,
      (SELECT count(*)::int FROM founder_capacity_holds WHERE generation_id=$1 AND state='ACTIVE' AND expires_at>clock_timestamp()) h,
      (SELECT coalesce(max(ordinal),0)::int FROM founder_numbers WHERE generation_id=$1) hi`,[G])).rows[0]!;
    return {...row,available:100-row.a-row.h};
  }
  async configure(actor:string,key:string,input:{applications_enabled:boolean;admissions_enabled:boolean}){
    this.access.assert(actor,'owner');
    return this.run(actor,key,'configure',input,async(tx,g)=>{
      if(g.state==='CLOSED' && input.admissions_enabled)conflict('GENERATION_CLOSED');
      await tx.query(`UPDATE founder_generations SET applications_enabled=$1,admissions_enabled=$2,version=version+1 WHERE id=$3`,
        [input.applications_enabled,input.admissions_enabled,G]);
      await this.event(tx,actor,'configuration.changed',randomUUID(),JSON.stringify(input));
      return input;
    });
  }
  async createApplication(actor:string,key:string,subjectId:string){
    this.access.assert(actor,'review');
    const person=await this.identity.resolve(subjectId);
    return this.run(actor,key,'application.create',{subject_id:subjectId},async(tx,g)=>{
      if(!g.applications_enabled || g.state==='CLOSED')conflict('APPLICATIONS_DISABLED');
      if((await tx.query('SELECT 1 FROM founder_applications WHERE generation_id=$1 AND person_id=$2',[G,person.personId])).rowCount)
        conflict('PERSON_ALREADY_APPLIED');
      const id=randomUUID();
      await tx.query(`INSERT INTO founder_applications(id,generation_id,person_id,auth_subject,state) VALUES($1,$2,$3,$4,'SUBMITTED')`,
        [id,G,person.personId,person.subjectId]);
      await this.event(tx,actor,'application.created',id,'controlled application');
      return {application_id:id,person_id:person.personId};
    });
  }
  async review(actor:string,key:string,input:{application_id:string;outcome:string;policy_version:string;requirements_satisfied:boolean;reason:string;expected_version:number}){
    this.access.assert(actor,'review');
    return this.run(actor,key,'eligibility.review',input,async(tx)=>{
      const a=(await tx.query<App>('SELECT * FROM founder_applications WHERE id=$1 FOR UPDATE',[input.application_id])).rows[0];
      if(!a)throw new NotFoundException('APPLICATION_NOT_FOUND');
      if(a.state==='ADMITTED'||a.version!==input.expected_version)conflict('INVALID_REVIEW_VERSION');
      const ready=input.outcome==='ELIGIBLE'&&input.requirements_satisfied;
      // Invalidating readiness cancels capacity in the same unit, without erasing the audit trail.
      if(!ready){
        const hs=await tx.query<{id:string}>(`UPDATE founder_capacity_holds SET state='CANCELLED',version=version+1
          WHERE application_id=$1 AND state='ACTIVE' RETURNING id`,[a.id]);
        for(const h of hs.rows)await this.event(tx,actor,'hold.cancelled',h.id,'eligibility invalidated');
      }
      const result=(await tx.query<App>(`UPDATE founder_applications SET state=$2,policy_version=$3,requirements_satisfied=$4,
        ready_for_admission_at=CASE WHEN $5 THEN coalesce(ready_for_admission_at,clock_timestamp()) ELSE NULL END,version=version+1
        WHERE id=$1 RETURNING *`,[a.id,input.outcome,input.policy_version,input.requirements_satisfied,ready])).rows[0]!;
      await this.event(tx,actor,'eligibility.reviewed',a.id,JSON.stringify({outcome:input.outcome,policy:input.policy_version,
        requirements:input.requirements_satisfied,reason:input.reason,ready_at:result.ready_for_admission_at}));
      return result;
    });
  }
  async allocate(actor:string,key:string){
    this.access.assert(actor,'admission');
    return this.run(actor,key,'hold.allocate',{},async(tx,g)=>{
      if(!g.admissions_enabled||g.state!=='OPEN')conflict('ADMISSIONS_DISABLED');
      await this.expire(tx,actor);
      const c=await this.counts(tx);
      if(c.a!==g.last_ordinal||c.hi!==c.a||c.available<0)conflict('INTEGRITY_CHECK_FAILED');
      if(c.available===0)conflict('NO_CAPACITY');
      const a=(await tx.query<App>(`SELECT a.* FROM founder_applications a WHERE a.generation_id=$1 AND a.state='ELIGIBLE'
        AND a.requirements_satisfied AND a.ready_for_admission_at IS NOT NULL
        AND NOT EXISTS(SELECT 1 FROM founder_capacity_holds h WHERE h.application_id=a.id AND h.state='ACTIVE')
        ORDER BY a.ready_for_admission_at,a.id LIMIT 1 FOR UPDATE OF a`,[G])).rows[0];
      if(!a)conflict('NO_READY_CANDIDATE');
      const id=randomUUID();
      const h=(await tx.query<Hold>(`WITH t AS(SELECT clock_timestamp() now) INSERT INTO founder_capacity_holds
        (id,generation_id,person_id,application_id,state,created_at,expires_at)
        SELECT $1,$2,$3,$4,'ACTIVE',t.now,t.now+interval '48 hours' FROM t RETURNING *`,[id,G,a.person_id,a.id])).rows[0]!;
      await this.event(tx,actor,'hold.created',id,'48h capacity only');
      return h;
    });
  }
  async extend(actor:string,key:string,input:{hold_id:string;hours:number;reason:string;expected_version:number}){
    this.access.assert(actor,'admission');
    return this.run(actor,key,'hold.extend',input,async tx=>{
      const h=(await tx.query<Hold>('SELECT * FROM founder_capacity_holds WHERE id=$1 FOR UPDATE',[input.hold_id])).rows[0];
      if(!h)throw new NotFoundException('HOLD_NOT_FOUND');
      if(h.state!=='ACTIVE'||h.renewal_count!==0||h.version!==input.expected_version)conflict('HOLD_EXTENSION_INVALID');
      const updated=await tx.query<Hold>(`UPDATE founder_capacity_holds SET expires_at=expires_at+($2*interval '1 hour'),
        renewal_count=1,version=version+1 WHERE id=$1 AND expires_at>clock_timestamp() RETURNING *`,[h.id,input.hours]);
      if(!updated.rows[0])conflict('HOLD_EXPIRED');
      await this.event(tx,actor,'hold.extended',h.id,input.reason);
      return updated.rows[0];
    });
  }
  async release(actor:string,key:string,input:{hold_id:string;reason:string}){
    this.access.assert(actor,'admission');
    return this.run(actor,key,'hold.release',input,async tx=>{
      const h=await tx.query<Hold>(`UPDATE founder_capacity_holds SET state='RELEASED',version=version+1
        WHERE id=$1 AND state='ACTIVE' RETURNING *`,[input.hold_id]);
      if(!h.rows[0])conflict('INVALID_HOLD');
      await this.event(tx,actor,'hold.released',input.hold_id,input.reason);return h.rows[0];
    });
  }
  async admit(actor:string,key:string,input:{application_id:string;hold_id:string},self=false):Promise<Admission>{
    if(!self)this.access.assert(actor,'admission');
    const app=(await this.db.query<App>('SELECT * FROM founder_applications WHERE id=$1',[input.application_id])).rows[0];
    if(!app)throw new NotFoundException('APPLICATION_NOT_FOUND');
    if(self&&app.auth_subject!==actor)throw new ForbiddenException('SUBJECT_MISMATCH');
    const person=await this.identity.resolve(app.auth_subject);
    if(person.personId!==app.person_id)throw new ForbiddenException('PERSON_IDENTITY_MISMATCH');
    const result=await this.run(actor,key,'admit',input,async(tx,g)=>{
      if(!g.admissions_enabled||g.state!=='OPEN')conflict('ADMISSIONS_DISABLED');
      const a=(await tx.query<App>('SELECT * FROM founder_applications WHERE id=$1 FOR UPDATE',[app.id])).rows[0]!;
      if((await tx.query('SELECT 1 FROM founder_memberships WHERE generation_id=$1 AND person_id=$2',[G,a.person_id])).rowCount)
        conflict('ALREADY_ADMITTED');
      if(a.state!=='ELIGIBLE'||!a.requirements_satisfied||!a.ready_for_admission_at)conflict('ELIGIBILITY_REQUIRED');
      const h=(await tx.query<Hold>(`SELECT * FROM founder_capacity_holds WHERE id=$1 AND application_id=$2 AND person_id=$3 FOR UPDATE`,
        [input.hold_id,a.id,a.person_id])).rows[0];
      if(!h||h.state!=='ACTIVE')conflict('INVALID_HOLD');
      const now=(await tx.query<{now:Date}>('SELECT clock_timestamp() now')).rows[0]!.now;
      if(h.expires_at<=now)conflict('HOLD_EXPIRED');
      const c=await this.counts(tx);
      if(c.a!==g.last_ordinal||c.a!==c.hi||c.available<0)conflict('INTEGRITY_CHECK_FAILED');
      if(c.a>=100)conflict('NO_CAPACITY');
      const number=c.a+1,mid=randomUUID(),nid=randomUUID();
      await tx.query(`UPDATE founder_generations SET last_ordinal=$1,state=CASE WHEN $1=100 THEN 'CLOSED' ELSE state END,
        version=version+1 WHERE id=$2`,[number,G]);
      await tx.query(`INSERT INTO founder_numbers(id,generation_id,ordinal,membership_id,original_person_id,state)
        VALUES($1,$2,$3,$4,$5,'ASSIGNED')`,[nid,G,number,mid,a.person_id]);
      await tx.query(`INSERT INTO founder_memberships(id,generation_id,person_id,application_id,hold_id,number_id,state,founder_since)
        VALUES($1,$2,$3,$4,$5,$6,'ACTIVE',$7)`,[mid,G,a.person_id,a.id,h.id,nid,now]);
      await tx.query(`INSERT INTO founder_identity_links(membership_id,generation_id,person_id,auth_subject,verification_ref)
        VALUES($1,$2,$3,$4,$5)`,[mid,G,a.person_id,person.subjectId,person.verificationRef]);
      await tx.query("UPDATE founder_capacity_holds SET state='CONSUMED',version=version+1 WHERE id=$1",[h.id]);
      await tx.query("UPDATE founder_applications SET state='ADMITTED',version=version+1 WHERE id=$1",[a.id]);
      const event=await this.event(tx,actor,'admitted',mid,'atomic admission');
      await tx.query(`INSERT INTO founder_outbox(event_id,generation_id,event_type,aggregate_id,aggregate_version,payload)
        VALUES($1,$2,'founders.admitted.v1',$3,0,$4::jsonb)`,[event,G,mid,JSON.stringify({membership_id:mid})]);
      return {membership_id:mid,person_id:a.person_id,number,display:'NEXACT FOUNDER · '+String(number).padStart(3,'0')+'/100',
        founder_since:now.toISOString(),state:'ACTIVE'};
    });
    this.logger.log({event:'founders.admission.success'});return result;
  }
  async requestTransition(actor:string,key:string,input:{membership_id:string;action:string;reason:string;expected_version:number}){
    this.access.assert(actor,'admission');
    return this.run(actor,key,'transition.request',input,async tx=>{
      const m=(await tx.query<{state:string;version:number}>('SELECT state,version FROM founder_memberships WHERE id=$1',[input.membership_id])).rows[0];
      if(!m)throw new NotFoundException('MEMBERSHIP_NOT_FOUND');
      if(m.state==='CLOSED'||m.version!==input.expected_version ||
        (input.action==='SUSPEND'&&m.state!=='ACTIVE') || (input.action==='RESTORE'&&m.state!=='SUSPENDED'))conflict('INVALID_STATE_TRANSITION');
      const id=randomUUID();
      await tx.query(`INSERT INTO founder_pending_actions(id,generation_id,membership_id,action,target_version,requester,reason)
        VALUES($1,$2,$3,$4,$5,$6,$7)`,[id,G,input.membership_id,input.action,input.expected_version,actor,input.reason]);
      await this.event(tx,actor,'transition.requested',id,input.reason);
      return {action_id:id};
    });
  }
  async approve(actor:string,key:string,actionId:string){
    this.access.assert(actor,'sensitive');
    return this.run(actor,key,'transition.approve',{action_id:actionId},async tx=>{
      const a=(await tx.query<{id:string;membership_id:string;requester:string;target_version:number;action:string;state:string;reason:string}>(
        'SELECT * FROM founder_pending_actions WHERE id=$1 FOR UPDATE',[actionId])).rows[0];
      if(!a)throw new NotFoundException('ACTION_NOT_FOUND');
      if(a.requester===actor)throw new ForbiddenException('SECOND_REVIEW_REQUIRED');
      if(a.state!=='REQUESTED')conflict('ACTION_ALREADY_EXECUTED');
      this.access.assert(a.requester,'admission');
      const m=(await tx.query<{state:string;version:number;number_id:string}>('SELECT * FROM founder_memberships WHERE id=$1 FOR UPDATE',[a.membership_id])).rows[0]!;
      if(m.state==='CLOSED'||m.version!==a.target_version ||
        (a.action==='SUSPEND'&&m.state!=='ACTIVE')||(a.action==='RESTORE'&&m.state!=='SUSPENDED'))conflict('INVALID_STATE_TRANSITION');
      const next=a.action==='CLOSE'?'CLOSED':a.action==='SUSPEND'?'SUSPENDED':'ACTIVE';
      await tx.query('UPDATE founder_memberships SET state=$2,version=version+1 WHERE id=$1',[a.membership_id,next]);
      if(next==='CLOSED')await tx.query("UPDATE founder_numbers SET state='RETIRED' WHERE id=$1",[m.number_id]);
      await tx.query("UPDATE founder_pending_actions SET state='EXECUTED',approver=$2,executed_at=clock_timestamp() WHERE id=$1",[a.id,actor]);
      const event=await this.event(tx,actor,'membership.'+next.toLowerCase(),a.membership_id,a.reason);
      await tx.query(`INSERT INTO founder_outbox(event_id,generation_id,event_type,aggregate_id,aggregate_version,payload)
        VALUES($1,$2,$3,$4,$5,$6::jsonb)`,[event,G,'founders.membership.changed.v1',a.membership_id,m.version+1,
        JSON.stringify({membership_id:a.membership_id,state:next})]);
      return {membership_id:a.membership_id,state:next};
    });
  }
  async capacity(actor:string){
    this.access.assertAny(actor,['review','admission','owner']);
    return this.db.transaction(async tx=>{
      const g=(await tx.query<Generation>('SELECT * FROM founder_generations WHERE id=$1 FOR UPDATE',[G])).rows[0]!;
      const c=await this.counts(tx);
      return {total:100,committed:c.a,active_holds:c.h,available:c.available,integrity:c.a===g.last_ordinal&&c.a===c.hi&&c.available>=0,...g};
    });
  }
  async list(actor:string){
    this.access.assertAny(actor,['review','admission','owner']);
    const [applications,holds,memberships,audit,actions]=await Promise.all([
      this.db.query(`SELECT * FROM founder_applications ORDER BY ready_for_admission_at NULLS LAST,id LIMIT 200`),
      this.db.query(`SELECT *,CASE WHEN state='ACTIVE' AND expires_at<=clock_timestamp() THEN 'EXPIRED' ELSE state END logical_state
        FROM founder_capacity_holds ORDER BY created_at DESC LIMIT 200`),
      this.db.query(`SELECT m.*,n.ordinal,n.state number_state FROM founder_memberships m JOIN founder_numbers n ON n.id=m.number_id ORDER BY n.ordinal`),
      this.db.query("SELECT id,action,resource_id,actor_id,reason,occurred_at FROM audit_logs WHERE action LIKE 'founders.%' ORDER BY occurred_at DESC LIMIT 200"),
      this.db.query("SELECT * FROM founder_pending_actions WHERE state='REQUESTED' ORDER BY created_at LIMIT 100"),
    ]);
    return {applications:applications.rows,holds:holds.rows,memberships:memberships.rows,audit:audit.rows,actions:actions.rows};
  }
  async operator(actor:string){
    const grants=this.access.grants(actor);
    return {authenticated:true,user_id:actor,founder_membership:await this.me(actor),founder_operator_grants:grants,
      permissions:{owner:grants.includes('owner'),admission:grants.includes('admission'),
        review:grants.includes('review'),sensitive:grants.includes('sensitive')}};
  }
  async resolveMembershipsByEmail(actor:string,emails:string[]):Promise<{results:MembershipResolution[]}>{
    this.access.assertAny(actor,['review','admission','owner']);
    const normalized=Array.from(new Set(emails.map(email=>email.trim().toLowerCase()).filter(Boolean)));
    if(!normalized.length)return {results:[]};
    const rows=(await this.db.query<{
      email:string;membership_id:string|null;state:string|null;founder_since:Date|null;ordinal:number|null;
    }>(`SELECT u.email_normalized email,m.id membership_id,m.state,m.founder_since,n.ordinal
      FROM users u
      LEFT JOIN founder_identity_links l ON l.auth_subject=u.id AND l.generation_id=$1
      LEFT JOIN founder_memberships m ON m.id=l.membership_id AND m.generation_id=l.generation_id
      LEFT JOIN founder_numbers n ON n.id=m.number_id
      WHERE u.email_normalized=ANY($2::text[]) AND u.deleted_at IS NULL AND u.status='active'`,[G,normalized])).rows;
    const byEmail=new Map<string,MembershipResolution>();
    for(const email of normalized)byEmail.set(email,{email,founder_membership:[],is_founder:false});
    for(const row of rows){
      const current=byEmail.get(row.email) ?? {email:row.email,founder_membership:[],is_founder:false};
      if(row.membership_id&&row.state&&row.founder_since&&row.ordinal){
        current.founder_membership.push({id:row.membership_id,state:row.state,founder_since:row.founder_since.toISOString(),ordinal:row.ordinal});
        if(row.state==='ACTIVE')current.is_founder=true;
      }
      byEmail.set(row.email,current);
    }
    return {results:Array.from(byEmail.values())};
  }
  async me(subject:string){
    return (await this.db.query(`SELECT m.id,m.state,m.founder_since,n.ordinal FROM founder_memberships m
      JOIN founder_identity_links l ON l.membership_id=m.id JOIN founder_numbers n ON n.id=m.number_id WHERE l.auth_subject=$1`,[subject])).rows;
  }
}
