import type { User } from "@prisma/client";

import { hasIamPermission, iamRoleDefinitions } from "@/server/iam";
import { serviceError, serviceOk } from "@/server/services/service-result";

const adminRoles = new Set(["ADMIN", "DEVELOPER", "SUPPORT"]);
const writeRoles = new Set(["ADMIN", "DEVELOPER"]);

export function assertAdminUser(user: Pick<User, "id" | "role">) {
  if (!hasIamPermission(user.role, "admin:read")) {
    return serviceError("FORBIDDEN", "Acesso restrito ao NEXACT Admin.");
  }

  return serviceOk(user);
}

export function assertAdminWriteUser(user: Pick<User, "id" | "role">) {
  if (!hasIamPermission(user.role, "admin:write")) {
    return serviceError(
      "FORBIDDEN",
      "Ação administrativa permitida apenas para administradores ou desenvolvedores.",
    );
  }

  return serviceOk(user);
}

export function assertAdminSettingsUser(user: Pick<User, "id" | "role">) {
  if (!hasIamPermission(user.role, "settings:configure")) {
    return serviceError(
      "FORBIDDEN",
      "A configuração da plataforma exige a permissão settings:configure.",
    );
  }

  return serviceOk(user);
}

export const adminRolePolicy = {
  read: Array.from(adminRoles),
  write: Array.from(writeRoles),
  roles: iamRoleDefinitions.map((role) => role.slug),
} as const;
