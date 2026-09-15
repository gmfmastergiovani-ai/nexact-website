import { describe,it,expect,vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { FounderAdminController } from '../src/founders/founder.controller';
import type { FounderService } from '../src/founders/founder.service';
import { FounderAccess } from '../src/founders/founder-identity';
describe('Founder HTTP input boundary',()=>{
 it('exposes explicit Founder operator grant contract',()=>{
  const owner=randomUUID();const reviewer=randomUUID();
  process.env.FOUNDERS_OWNER_IDS=owner;
  process.env.FOUNDERS_ADMISSION_IDS=owner;
  process.env.FOUNDERS_REVIEWER_IDS=reviewer;
  process.env.FOUNDERS_SENSITIVE_IDS=reviewer;
  const access=new FounderAccess();
  expect(access.resolve(owner)).toEqual({owner:true,admission:true,review:false,sensitive:false});
  expect(access.grants(owner)).toEqual(['admission','owner']);
  expect(access.resolve(reviewer)).toEqual({owner:false,admission:false,review:true,sensitive:true});
  expect(access.grants(reviewer)).toEqual(['review','sensitive']);
  expect(()=>access.assertAny(owner,['review','admission','owner'])).not.toThrow();
  expect(()=>access.assertAny(reviewer,['review','admission','owner'])).not.toThrow();
  expect(()=>access.assertAny(randomUUID(),['review','admission','owner'])).toThrow('FOUNDER_PERMISSION_DENIED');
 });
 it('operator endpoint returns service contract without command side effects',async()=>{
  const operator=vi.fn().mockResolvedValue({authenticated:true,founder_operator_grants:['owner','admission']});
  const c=new FounderAdminController({operator} as unknown as FounderService);
  await expect(c.operator({userId:'subject-1',sessionId:'session-1'})).resolves.toEqual(
   {authenticated:true,founder_operator_grants:['owner','admission']});
  expect(operator).toHaveBeenCalledWith('subject-1');
 });
 it('membership-resolution endpoint delegates canonical Founder lookup to service',async()=>{
  const resolveMembershipsByEmail=vi.fn().mockResolvedValue({results:[{email:'founder@nexact.com.br',is_founder:true}]});
  const c=new FounderAdminController({resolveMembershipsByEmail} as unknown as FounderService);
  await expect(c.membershipResolution({userId:'subject-1',sessionId:'session-1'},
   {emails:['Founder@NEXACT.com.br']})).resolves.toEqual({results:[{email:'founder@nexact.com.br',is_founder:true}]});
  expect(resolveMembershipsByEmail).toHaveBeenCalledWith('subject-1',['founder@nexact.com.br']);
 });
 it('T14 rejects client ordinal before invoking admission',()=>{
  const admit=vi.fn();const c=new FounderAdminController({admit} as unknown as FounderService);
  expect(()=>c.admit({userId:randomUUID(),sessionId:randomUUID()},randomUUID(),
   {application_id:randomUUID(),hold_id:randomUUID(),ordinal:1})).toThrow();
  expect(admit).not.toHaveBeenCalled();
 });
 it('requires idempotency key before invoking admission',()=>{
  const admit=vi.fn();const c=new FounderAdminController({admit} as unknown as FounderService);
  expect(()=>c.admit({userId:randomUUID(),sessionId:randomUUID()},undefined,
   {application_id:randomUUID(),hold_id:randomUUID()})).toThrow();
  expect(admit).not.toHaveBeenCalled();
 });
});
