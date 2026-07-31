import { Prisma, type User, type UserRole } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { serviceError, serviceOk } from "@/server/services/service-result";

import {
  hasIamPermission,
  iamPermissions,
  iamRoleDefinitions,
  type IamPermissionKey,
  prismaUserRoleToIamRole,
} from "./iam-policy";

const scopeSchema = z.enum([
  "platform",
  "organization",
  "team",
  "product",
  "project",
  "resource",
]);

export const iamListQuerySchema = z.object({
  module: z.string().min(1).optional(),
  order: z.enum(["asc", "desc"]).default("asc"),
  q: z.string().min(1).optional(),
  scope: scopeSchema.optional(),
  status: z
    .enum(["active", "inactive", "pending", "suspended", "archived"])
    .optional(),
});

export const createIamRoleSchema = z.object({
  description: z.string().min(10).max(800),
  inherits: z.array(z.string().min(2).max(120)).default([]),
  name: z.string().min(2).max(120),
  permissionKeys: z.array(z.string().min(2).max(120)).default([]),
  priority: z.number().int().min(0).default(0),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

export const assignIamRoleSchema = z.object({
  expiresAt: z.string().datetime().nullable().optional(),
  roleId: z.string().min(1),
  scope: scopeSchema.default("platform"),
  scopeId: z.string().min(1).nullable().optional(),
  startsAt: z.string().datetime().nullable().optional(),
  userId: z.string().min(1),
});

export const linkIamPermissionSchema = z.object({
  effect: z.enum(["allow", "deny"]).default("allow"),
  permissionId: z.string().min(1),
  roleId: z.string().min(1),
});

export const duplicateIamRoleSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

const statusToPrisma = {
  active: "ACTIVE",
  archived: "ARCHIVED",
  inactive: "INACTIVE",
  pending: "PENDING",
  suspended: "SUSPENDED",
} as const;

const scopeToPrisma = {
  organization: "ORGANIZATION",
  platform: "PLATFORM",
  product: "PRODUCT",
  project: "PROJECT",
  resource: "RESOURCE",
  team: "TEAM",
} as const;

const effectToPrisma = {
  allow: "ALLOW",
  deny: "DENY",
} as const;

const toJsonInput = (value: Record<string, unknown>) =>
  value as Prisma.InputJsonValue;

async function auditIam(params: {
  action: string;
  actorId?: string | null;
  entityId?: string | null;
  entityType: string;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      actorId: params.actorId,
      entityId: params.entityId,
      entityType: params.entityType,
      metadata: params.metadata ? toJsonInput(params.metadata) : undefined,
    },
  });
}

function fallbackRoles(filters: Partial<z.infer<typeof iamListQuerySchema>>) {
  const search = filters.q?.toLowerCase();
  const data = iamRoleDefinitions
    .filter((role) =>
      search
        ? role.name.toLowerCase().includes(search) ||
          role.slug.toLowerCase().includes(search)
        : true,
    )
    .map((role) => ({
      ...role,
      assignmentsCount: role.slug === "admin" ? 1 : 0,
      childrenCount: iamRoleDefinitions.filter((item) =>
        item.inherits?.includes(role.slug),
      ).length,
      permissionsCount: role.permissions.length,
      status: "active",
    }));

  return { data, total: data.length };
}

function fallbackPermissions(
  filters: Partial<z.infer<typeof iamListQuerySchema>>,
) {
  const search = filters.q?.toLowerCase();
  const data = iamPermissions.filter((permission) =>
    search
      ? permission.key.includes(search) ||
        permission.module.toLowerCase().includes(search)
      : filters.module
        ? permission.module === filters.module
        : true,
  );

  return { data, total: data.length };
}

export const iamService = {
  async assignRole(
    input: z.infer<typeof assignIamRoleSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para atribuição real de papéis.",
      );
    }

    const role = await prisma.iamRole.findUnique({
      where: { id: input.roleId },
    });
    if (!role) return serviceError("NOT_FOUND", "Papel não encontrado.");
    if (role.slug === "super-admin") {
      return serviceError(
        "FORBIDDEN",
        "Atribuição de Super Administrador exige fluxo dedicado.",
      );
    }

    const existingAssignment = await prisma.iamRoleAssignment.findFirst({
      where: {
        roleId: input.roleId,
        scope: scopeToPrisma[input.scope],
        scopeId: input.scopeId ?? null,
        userId: input.userId,
      },
    });

    const assignment = existingAssignment
      ? await prisma.iamRoleAssignment.update({
          data: {
            assignedById: actor?.id,
            expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
            scopeId: input.scopeId,
            startsAt: input.startsAt ? new Date(input.startsAt) : null,
            status: "ACTIVE",
          },
          where: { id: existingAssignment.id },
        })
      : await prisma.iamRoleAssignment.create({
          data: {
            assignedById: actor?.id,
            expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
            roleId: input.roleId,
            scope: scopeToPrisma[input.scope],
            scopeId: input.scopeId,
            startsAt: input.startsAt ? new Date(input.startsAt) : null,
            userId: input.userId,
          },
        });

    await auditIam({
      action: "iam.role.assigned",
      actorId: actor?.id,
      entityId: assignment.id,
      entityType: "IamRoleAssignment",
      metadata: input,
    });

    return serviceOk(assignment);
  },

  async createRole(
    input: z.infer<typeof createIamRoleSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de papéis.",
      );
    }

    const permissions = await prisma.iamPermission.findMany({
      where: { key: { in: input.permissionKeys } },
    });

    const role = await prisma.iamRole.create({
      data: {
        description: input.description,
        name: input.name,
        permissions: {
          create: permissions.map((permission) => ({
            effect: "ALLOW",
            permissionId: permission.id,
          })),
        },
        priority: input.priority,
        slug: input.slug,
      },
      include: { _count: { select: { assignments: true, permissions: true } } },
    });

    const inheritedRoles = await prisma.iamRole.findMany({
      where: { slug: { in: input.inherits } },
    });

    if (inheritedRoles.length > 0) {
      await prisma.iamRoleInheritance.createMany({
        data: inheritedRoles.map((parent) => ({
          childId: role.id,
          parentId: parent.id,
        })),
        skipDuplicates: true,
      });
    }

    await auditIam({
      action: "iam.role.created",
      actorId: actor?.id,
      entityId: role.id,
      entityType: "IamRole",
      metadata: { permissionKeys: input.permissionKeys },
    });

    return serviceOk(role);
  },

  async duplicateRole(
    roleId: string,
    input: z.infer<typeof duplicateIamRoleSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para duplicação real de papéis.",
      );
    }

    const source = await prisma.iamRole.findUnique({
      include: {
        permissions: true,
      },
      where: { id: roleId },
    });
    if (!source) return serviceError("NOT_FOUND", "Papel base não encontrado.");

    const duplicated = await prisma.iamRole.create({
      data: {
        description: `${source.description} (duplicado)`,
        name: input.name,
        permissions: {
          create: source.permissions.map((permission) => ({
            conditions: permission.conditions ?? undefined,
            effect: permission.effect,
            permissionId: permission.permissionId,
          })),
        },
        priority: source.priority,
        slug: input.slug,
      },
      include: { _count: { select: { assignments: true, permissions: true } } },
    });

    await auditIam({
      action: "iam.role.duplicated",
      actorId: actor?.id,
      entityId: duplicated.id,
      entityType: "IamRole",
      metadata: { sourceRoleId: roleId },
    });

    return serviceOk(duplicated);
  },

  async ensureSystemCatalog() {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        mode: "safe-fallback",
        permissions: iamPermissions.length,
        roles: iamRoleDefinitions.length,
      });
    }

    for (const permission of iamPermissions) {
      await prisma.iamPermission.upsert({
        create: {
          action: permission.action,
          description: permission.description,
          key: permission.key,
          module: permission.module,
          scope: permission.scope,
        },
        update: {
          action: permission.action,
          description: permission.description,
          module: permission.module,
          scope: permission.scope,
          status: "ACTIVE",
        },
        where: { key: permission.key },
      });
    }

    for (const definition of iamRoleDefinitions) {
      const role = await prisma.iamRole.upsert({
        create: {
          description: definition.description,
          name: definition.name,
          priority: definition.priority,
          slug: definition.slug,
          system: definition.system,
        },
        update: {
          description: definition.description,
          name: definition.name,
          priority: definition.priority,
          status: "ACTIVE",
          system: definition.system,
        },
        where: { slug: definition.slug },
      });

      if (definition.inherits?.length) {
        const parents = await prisma.iamRole.findMany({
          where: { slug: { in: definition.inherits } },
        });

        await prisma.iamRoleInheritance.createMany({
          data: parents.map((parent) => ({
            childId: role.id,
            parentId: parent.id,
          })),
          skipDuplicates: true,
        });
      }

      const permissions = await prisma.iamPermission.findMany({
        where: { key: { in: definition.permissions } },
      });

      for (const permission of permissions) {
        await prisma.iamRolePermission.upsert({
          create: {
            effect: "ALLOW",
            permissionId: permission.id,
            roleId: role.id,
          },
          update: { effect: "ALLOW" },
          where: {
            roleId_permissionId: {
              permissionId: permission.id,
              roleId: role.id,
            },
          },
        });
      }
    }

    return serviceOk({
      permissions: iamPermissions.length,
      roles: iamRoleDefinitions.length,
    });
  },

  async hasPermission(
    user: Pick<User, "id" | "role">,
    permission: IamPermissionKey,
    scope?: {
      scope?: "ORGANIZATION" | "PLATFORM" | "PRODUCT" | "RESOURCE" | "TEAM";
      scopeId?: string | null;
    },
  ) {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        allowed: hasIamPermission(user.role, permission),
        mode: "safe-fallback",
        permission,
      });
    }

    const assignments = await prisma.iamRoleAssignment.findMany({
      include: {
        role: {
          include: {
            permissions: {
              include: { permission: true },
            },
          },
        },
      },
      where: {
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        status: "ACTIVE",
        userId: user.id,
      },
    });

    const assignedLinks = assignments.flatMap((assignment) => {
      const scopeMatches =
        !scope?.scope ||
        assignment.scope === scope.scope ||
        assignment.scope === "PLATFORM";
      const scopeIdMatches =
        !scope?.scopeId ||
        !assignment.scopeId ||
        assignment.scopeId === scope.scopeId;

      return scopeMatches && scopeIdMatches ? assignment.role.permissions : [];
    });

    const explicitDeny = assignedLinks.some(
      (link) => link.effect === "DENY" && link.permission.key === permission,
    );
    const explicitAllow = assignedLinks.some(
      (link) => link.effect === "ALLOW" && link.permission.key === permission,
    );
    const fallbackAllow = hasIamPermission(user.role, permission);
    const allowed = !explicitDeny && (explicitAllow || fallbackAllow);

    if (!allowed) {
      await auditIam({
        action: "iam.access.denied",
        actorId: user.id,
        entityType: "IamPermission",
        metadata: { permission, scope },
      });
    }

    return serviceOk({ allowed, permission });
  },

  async linkPermission(
    input: z.infer<typeof linkIamPermissionSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para associação real de permissões.",
      );
    }

    const link = await prisma.iamRolePermission.upsert({
      create: {
        effect: effectToPrisma[input.effect],
        permissionId: input.permissionId,
        roleId: input.roleId,
      },
      update: {
        effect: effectToPrisma[input.effect],
      },
      where: {
        roleId_permissionId: {
          permissionId: input.permissionId,
          roleId: input.roleId,
        },
      },
    });

    await auditIam({
      action: "iam.role_permission.linked",
      actorId: actor?.id,
      entityId: link.id,
      entityType: "IamRolePermission",
      metadata: input,
    });

    return serviceOk(link);
  },

  async listPermissions(
    filters: Partial<z.infer<typeof iamListQuerySchema>> = {},
  ) {
    const parsed = iamListQuerySchema.partial().parse(filters);
    if (!isDatabaseConfigured()) return serviceOk(fallbackPermissions(parsed));

    const permissions = await prisma.iamPermission.findMany({
      include: { _count: { select: { roleLinks: true } } },
      orderBy: [{ module: "asc" }, { key: "asc" }],
      take: 200,
      where: {
        deletedAt: null,
        module: parsed.module,
        scope: parsed.scope ? scopeToPrisma[parsed.scope] : undefined,
        status: parsed.status ? statusToPrisma[parsed.status] : undefined,
        OR: parsed.q
          ? [
              { key: { contains: parsed.q, mode: "insensitive" } },
              { module: { contains: parsed.q, mode: "insensitive" } },
              { description: { contains: parsed.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    return serviceOk({
      data: permissions.map((permission) => ({
        ...permission,
        rolesCount: permission._count.roleLinks,
      })),
      total: permissions.length,
    });
  },

  async listRoles(filters: Partial<z.infer<typeof iamListQuerySchema>> = {}) {
    const parsed = iamListQuerySchema.partial().parse(filters);
    if (!isDatabaseConfigured()) return serviceOk(fallbackRoles(parsed));

    const roles = await prisma.iamRole.findMany({
      include: {
        _count: {
          select: {
            assignments: true,
            childRelations: true,
            permissions: true,
          },
        },
        permissions: {
          include: { permission: true },
          take: 20,
        },
      },
      orderBy: [{ priority: "desc" }, { name: parsed.order ?? "asc" }],
      take: 100,
      where: {
        deletedAt: null,
        status: parsed.status ? statusToPrisma[parsed.status] : undefined,
        OR: parsed.q
          ? [
              { name: { contains: parsed.q, mode: "insensitive" } },
              { slug: { contains: parsed.q, mode: "insensitive" } },
              { description: { contains: parsed.q, mode: "insensitive" } },
            ]
          : undefined,
      },
    });

    return serviceOk({
      data: roles.map((role) => ({
        ...role,
        assignmentsCount: role._count.assignments,
        childrenCount: role._count.childRelations,
        permissionsCount: role._count.permissions,
      })),
      total: roles.length,
    });
  },

  roleForPrismaUserRole(role: UserRole) {
    return prismaUserRoleToIamRole[role];
  },
};
