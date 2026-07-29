import type { User } from "@prisma/client";

import { serviceError, serviceOk } from "@/server/services/service-result";

const adminRoles = new Set(["ADMIN", "DEVELOPER", "SUPPORT"]);
const writeRoles = new Set(["ADMIN", "DEVELOPER"]);

export function assertAdminUser(user: Pick<User, "id" | "role">) {
  if (!adminRoles.has(user.role)) {
    return serviceError("FORBIDDEN", "Acesso restrito ao NEXACT Admin.");
  }

  return serviceOk(user);
}

export function assertAdminWriteUser(user: Pick<User, "id" | "role">) {
  if (!writeRoles.has(user.role)) {
    return serviceError(
      "FORBIDDEN",
      "Ação administrativa permitida apenas para administradores ou desenvolvedores.",
    );
  }

  return serviceOk(user);
}

export const adminRolePolicy = {
  read: Array.from(adminRoles),
  write: Array.from(writeRoles),
} as const;
