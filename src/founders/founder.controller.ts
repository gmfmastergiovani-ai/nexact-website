import { Body, Controller, Get, Header, Headers, Param, Post, UseGuards } from '@nestjs/common';
import { z } from 'zod';
import { AccessTokenGuard } from '../auth/access-token.guard';
import { CurrentAuth, type AuthContext } from '../auth/auth-context';
import { FounderService } from './founder.service';
import { adminHtml, adminJs } from './founder-admin';
const keySchema=z.string().min(1).max(150);
const uuid=z.uuid();
const reason=z.string().trim().min(3).max(1000);
const application=z.object({subject_id:uuid}).strict();
const review=z.object({application_id:uuid,outcome:z.enum(['ELIGIBLE','NOT_ELIGIBLE','REVIEW_REQUIRED']),
 policy_version:z.string().min(1).max(80),requirements_satisfied:z.boolean(),reason,expected_version:z.number().int().min(0)}).strict();
const admission=z.object({application_id:uuid,hold_id:uuid}).strict();
const extension=z.object({hold_id:uuid,hours:z.number().positive().max(24),reason,expected_version:z.number().int().min(0)}).strict();
const transition=z.object({membership_id:uuid,action:z.enum(['SUSPEND','RESTORE','CLOSE']),reason,expected_version:z.number().int().min(0)}).strict();
const flags=z.object({applications_enabled:z.boolean(),admissions_enabled:z.boolean()}).strict();
const membershipResolution=z.object({
 emails:z.array(z.email().transform((email)=>email.trim().toLowerCase())).max(200),
}).strict();

@Controller('admin/founders')
@UseGuards(AccessTokenGuard)
export class FounderAdminController {
 constructor(private readonly service:FounderService){}
 @Get('operator') operator(@CurrentAuth() c:AuthContext){return this.service.operator(c.userId);}
 @Post('membership-resolution') membershipResolution(@CurrentAuth() c:AuthContext,@Body() b:unknown){
  return this.service.resolveMembershipsByEmail(c.userId,membershipResolution.parse(b).emails);}
 @Get() list(@CurrentAuth() c:AuthContext){return this.service.list(c.userId);}
 @Get('capacity') capacity(@CurrentAuth() c:AuthContext){return this.service.capacity(c.userId);}
 @Post('configuration') configure(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.configure(c.userId,keySchema.parse(k),flags.parse(b));}
 @Post('applications') create(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.createApplication(c.userId,keySchema.parse(k),application.parse(b).subject_id);}
 @Post('reviews') review(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.review(c.userId,keySchema.parse(k),review.parse(b));}
 @Post('holds') hold(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  z.object({}).strict().parse(b);return this.service.allocate(c.userId,keySchema.parse(k));}
 @Post('extensions') extend(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.extend(c.userId,keySchema.parse(k),extension.parse(b));}
 @Post('releases') release(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.release(c.userId,keySchema.parse(k),z.object({hold_id:uuid,reason}).strict().parse(b));}
 @Post('admissions') admit(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.admit(c.userId,keySchema.parse(k),admission.parse(b));}
 @Post('transitions') transition(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.requestTransition(c.userId,keySchema.parse(k),transition.parse(b));}
 @Post('approvals/:id') approve(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Param('id') id:unknown,@Body() b:unknown){
  z.object({}).strict().parse(b);return this.service.approve(c.userId,keySchema.parse(k),uuid.parse(id));}
}
@Controller('founders')
export class FounderController {
 constructor(private readonly service:FounderService){}
 @Get('admin') @Header('Content-Type','text/html; charset=utf-8') admin(){return adminHtml;}
 @Get('admin.js') @Header('Content-Type','application/javascript; charset=utf-8') script(){return adminJs;}
 @Get('me') @UseGuards(AccessTokenGuard) me(@CurrentAuth() c:AuthContext){return this.service.me(c.userId);}
 @Post('admissions') @UseGuards(AccessTokenGuard)
 admit(@CurrentAuth() c:AuthContext,@Headers('idempotency-key') k:unknown,@Body() b:unknown){
  return this.service.admit(c.userId,keySchema.parse(k),admission.parse(b),true);}
}
