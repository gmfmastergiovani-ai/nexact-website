import type { Permission, UserRole } from "@/server/domain";
import { rbacMatrix } from "@/server/auth/auth-architecture";
import {
  hasIamPermission,
  legacyPermissionMap,
  type IamPermissionKey,
  type IamRoleSlug,
} from "@/server/iam";

const roleMap = {
  Administrador: "admin",
  "Beta Tester": "member",
  Cliente: "member",
  Desenvolvedor: "admin",
  Suporte: "support",
} as const;

const domainRoleToIamRole = {
  admin: "admin",
  member: "user",
  owner: "super-admin",
  support: "support",
  viewer: "guest",
} as const satisfies Record<UserRole, IamRoleSlug>;

export const hasPermission = (role: UserRole, permission: Permission) =>
  permission in legacyPermissionMap
    ? hasIamPermission(
        domainRoleToIamRole[role],
        legacyPermissionMap[permission as keyof typeof legacyPermissionMap],
      )
    : hasIamPermission(
        domainRoleToIamRole[role],
        permission as IamPermissionKey,
      ) || rbacMatrix[role].includes(permission);

export const publicRoleToDomainRole = (role: keyof typeof roleMap): UserRole =>
  roleMap[role];
