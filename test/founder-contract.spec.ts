import { describe,it,expect,vi } from 'vitest';
import { randomUUID } from 'node:crypto';
import { FounderAdminController } from '../src/founders/founder.controller';
import type { FounderService } from '../src/founders/founder.service';
describe('Founder HTTP input boundary',()=>{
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
