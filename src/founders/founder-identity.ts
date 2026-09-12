import { ForbiddenException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { AuthRepository } from '../auth/auth.repository';
import { z } from 'zod';

export interface PersonIdentity {
  personId: string;
  subjectId: string;
  verificationRef: string;
}
export interface PersonIdentityPort {
  resolve(subjectId: string): Promise<PersonIdentity>;
}
export const PERSON_IDENTITY = Symbol('PERSON_IDENTITY');
const ids = (name: string): Set<string> => new Set(
  z.array(z.uuid()).parse((process.env[name] ?? '').split(',').filter(Boolean)),
);
export type Permission = 'review' | 'admission' | 'sensitive' | 'owner';
@Injectable()
export class FounderAccess {
  assert(actor: string, permission: Permission): void {
    const names = {review:'FOUNDERS_REVIEWER_IDS',admission:'FOUNDERS_ADMISSION_IDS',
      sensitive:'FOUNDERS_SENSITIVE_IDS',owner:'FOUNDERS_OWNER_IDS'};
    if (!ids(names[permission]).has(actor)) throw new ForbiddenException('FOUNDER_PERMISSION_DENIED');
  }
}
/** Temporary adapter: explicit operator-verified Platform subjects, never email matching.
 * This list is empty by default. Replace at the port when central person convergence ships.
 */
@Injectable()
export class PlatformPersonAdapter implements PersonIdentityPort {
  constructor(private readonly users: AuthRepository) {}
  async resolve(subjectId: string): Promise<PersonIdentity> {
    const user = await this.users.findUserById(subjectId);
    if (!user || user.status !== 'active') throw new ForbiddenException('IDENTITY_NOT_ACTIVE');
    if (!ids('FOUNDERS_VERIFIED_PERSON_IDS').has(subjectId)) {
      throw new ServiceUnavailableException('PERSON_VERIFICATION_REQUIRED');
    }
    return {personId:user.id,subjectId:user.id,verificationRef:'platform-controlled-subject-v1'};
  }
}
