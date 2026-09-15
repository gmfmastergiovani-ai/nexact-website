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
  resolve(actor: string): Record<Permission, boolean> {
    return {
      review: ids('FOUNDERS_REVIEWER_IDS').has(actor),
      admission: ids('FOUNDERS_ADMISSION_IDS').has(actor),
      sensitive: ids('FOUNDERS_SENSITIVE_IDS').has(actor),
      owner: ids('FOUNDERS_OWNER_IDS').has(actor),
    };
  }

  grants(actor: string): Permission[] {
    const resolved = this.resolve(actor);
    return (Object.keys(resolved) as Permission[]).filter(
      (permission) => resolved[permission],
    );
  }

  assert(actor: string, permission: Permission): void {
    if (!this.resolve(actor)[permission]) {
      throw new ForbiddenException('FOUNDER_PERMISSION_DENIED');
    }
  }

  assertAny(actor: string, permissions: Permission[]): void {
    const resolved = this.resolve(actor);
    if (!permissions.some((permission) => resolved[permission])) {
      throw new ForbiddenException('FOUNDER_PERMISSION_DENIED');
    }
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
