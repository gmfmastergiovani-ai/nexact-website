import type { Permission, UserRole } from "@/server/domain";
import { rbacMatrix } from "@/server/auth/auth-architecture";

const roleMap = {
  Administrador: "admin",
  "Beta Tester": "member",
  Cliente: "member",
  Desenvolvedor: "admin",
  Suporte: "support",
} as const;

export const hasPermission = (role: UserRole, permission: Permission) =>
  rbacMatrix[role].includes(permission);

export const publicRoleToDomainRole = (role: keyof typeof roleMap): UserRole =>
  roleMap[role];
