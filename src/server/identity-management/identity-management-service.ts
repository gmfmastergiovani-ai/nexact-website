import { Prisma, type User } from "@prisma/client";
import { z } from "zod";

import { isDatabaseConfigured, prisma } from "@/server/database/prisma";
import { mockCompanies, mockUsers } from "@/server/mock/platform-data";
import { serviceError, serviceOk } from "@/server/services/service-result";

export const organizationTypeSchema = z.enum([
  "individual",
  "company",
  "office",
  "institution",
  "custom",
]);

export const organizationMemberRoleSchema = z.enum([
  "owner",
  "admin",
  "member",
  "billing",
  "viewer",
]);

export const invitationStatusSchema = z.enum([
  "pending",
  "accepted",
  "declined",
  "canceled",
  "expired",
]);

export const accountStatusSchema = z.enum([
  "active",
  "inactive",
  "pending",
  "suspended",
  "archived",
]);

export const identityListQuerySchema = z.object({
  organization: z.string().min(1).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  q: z.string().min(1).optional(),
  role: organizationMemberRoleSchema.optional(),
  sort: z.enum(["createdAt", "email", "name", "status"]).default("createdAt"),
  status: accountStatusSchema.optional(),
  type: organizationTypeSchema.optional(),
});

export const invitationListQuerySchema = identityListQuerySchema
  .omit({ status: true })
  .extend({
    status: invitationStatusSchema.optional(),
  });

export const createOrganizationSchema = z.object({
  billingEmail: z.string().email().optional(),
  document: z.string().min(3).max(40).optional(),
  name: z.string().min(2).max(160),
  ownerId: z.string().min(1).optional(),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
  type: organizationTypeSchema.default("company"),
});

export const createTeamSchema = z.object({
  companyId: z.string().min(1),
  description: z.string().max(500).optional(),
  name: z.string().min(2).max(120),
  ownerId: z.string().min(1).optional(),
  slug: z
    .string()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/),
});

export const updateTeamSchema = z.object({
  description: z.string().max(500).nullable().optional(),
  name: z.string().min(2).max(120).optional(),
  ownerId: z.string().min(1).nullable().optional(),
  status: accountStatusSchema.optional(),
});

export const inviteMemberSchema = z.object({
  companyId: z.string().min(1),
  email: z.string().email(),
  expiresInDays: z.number().int().min(1).max(30).default(7),
  role: organizationMemberRoleSchema.default("member"),
});

export const updateMemberSchema = z.object({
  role: organizationMemberRoleSchema.optional(),
  status: accountStatusSchema.optional(),
  teamId: z.string().min(1).nullable().optional(),
});

export type IdentityListQuery = Partial<
  z.infer<typeof identityListQuerySchema>
>;
export type InvitationListQuery = Partial<
  z.infer<typeof invitationListQuerySchema>
>;

const organizationTypeToPrisma = {
  company: "COMPANY",
  custom: "CUSTOM",
  individual: "INDIVIDUAL",
  institution: "INSTITUTION",
  office: "OFFICE",
} as const;

const organizationTypeFromPrisma = {
  COMPANY: "company",
  CUSTOM: "custom",
  INDIVIDUAL: "individual",
  INSTITUTION: "institution",
  OFFICE: "office",
} as const;

const roleToPrisma = {
  admin: "ADMIN",
  billing: "BILLING",
  member: "MEMBER",
  owner: "OWNER",
  viewer: "VIEWER",
} as const;

const roleFromPrisma = {
  ADMIN: "admin",
  BILLING: "billing",
  MEMBER: "member",
  OWNER: "owner",
  VIEWER: "viewer",
} as const;

const statusToPrisma = {
  active: "ACTIVE",
  archived: "ARCHIVED",
  inactive: "INACTIVE",
  pending: "PENDING",
  suspended: "SUSPENDED",
} as const;

const statusFromPrisma = {
  ACTIVE: "active",
  ARCHIVED: "archived",
  INACTIVE: "inactive",
  PENDING: "pending",
  SUSPENDED: "suspended",
} as const;

const invitationStatusToPrisma = {
  accepted: "ACCEPTED",
  canceled: "CANCELED",
  declined: "DECLINED",
  expired: "EXPIRED",
  pending: "PENDING",
} as const;

const invitationStatusFromPrisma = {
  ACCEPTED: "accepted",
  CANCELED: "canceled",
  DECLINED: "declined",
  EXPIRED: "expired",
  PENDING: "pending",
} as const;

const toJsonInput = (value: Record<string, unknown>) =>
  value as Prisma.InputJsonValue;

const addDays = (date: Date, days: number) =>
  new Date(date.getTime() + days * 24 * 60 * 60 * 1000);

async function auditIdentity(params: {
  action: string;
  actorId?: string | null;
  companyId?: string | null;
  entityId?: string | null;
  entityType: string;
  metadata?: Record<string, unknown>;
}) {
  if (!isDatabaseConfigured()) return;

  await prisma.auditLog.create({
    data: {
      action: params.action,
      actorId: params.actorId,
      companyId: params.companyId,
      entityId: params.entityId,
      entityType: params.entityType,
      metadata: params.metadata ? toJsonInput(params.metadata) : undefined,
    },
  });
}

function fallbackUsers(filters: IdentityListQuery = {}) {
  const search = filters.q?.toLowerCase();
  const data = mockUsers
    .filter((user) =>
      search
        ? user.email.toLowerCase().includes(search) ||
          user.fullName.toLowerCase().includes(search)
        : true,
    )
    .map((user) => ({
      ...user,
      devicesCount: 0,
      feedbacksCount: 0,
      licensesCount: 0,
      organizationName:
        mockCompanies.find((company) => company.id === user.companyId)?.name ??
        null,
    }));

  return { data, total: data.length };
}

function fallbackOrganizations(filters: IdentityListQuery = {}) {
  const search = filters.q?.toLowerCase();
  const data = mockCompanies
    .filter((company) =>
      search
        ? company.name.toLowerCase().includes(search) ||
          company.slug.toLowerCase().includes(search)
        : true,
    )
    .map((company) => ({
      ...company,
      invitationsCount: 1,
      licensesCount: 1,
      membersCount: mockUsers.filter((user) => user.companyId === company.id)
        .length,
      ownerName: "Giovanni Oliveira",
      productsCount: 1,
      teamsCount: 1,
      typeLabel: "company",
    }));

  return { data, total: data.length };
}

const fallbackTeams = [
  {
    companyId: "company-nexact-demo",
    companyName: "NEXACT Demo Workspace",
    id: "team-demo-operations",
    membersCount: 1,
    name: "Operações",
    ownerName: "Giovanni Oliveira",
    slug: "operacoes",
    status: "active",
  },
] as const;

const fallbackInvitations = [
  {
    companyId: "company-nexact-demo",
    companyName: "NEXACT Demo Workspace",
    email: "novo.membro@nexact.demo",
    expiresAt: "2026-08-06T00:00:00.000Z",
    id: "invitation-demo-001",
    role: "member",
    status: "pending",
  },
] as const;

export const identityManagementService = {
  async acceptInvitation(token: string, user?: Pick<User, "id"> | null) {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        accepted: true,
        mode: "safe-fallback",
        token,
      });
    }

    try {
      const invitation = await prisma.organizationInvitation.findUnique({
        where: { token },
      });
      if (!invitation)
        return serviceError("NOT_FOUND", "Convite não encontrado.");
      if (invitation.status !== "PENDING") {
        return serviceError("CONFLICT", "Convite não está pendente.");
      }
      if (invitation.expiresAt < new Date()) {
        await prisma.organizationInvitation.update({
          data: { status: "EXPIRED" },
          where: { id: invitation.id },
        });
        return serviceError("CONFLICT", "Convite expirado.");
      }

      const updated = await prisma.organizationInvitation.update({
        data: {
          acceptedAt: new Date(),
          status: "ACCEPTED",
          userId: user?.id,
        },
        where: { id: invitation.id },
      });

      if (user) {
        await prisma.organizationMember.upsert({
          create: {
            companyId: invitation.companyId,
            joinedAt: new Date(),
            role: invitation.role,
            status: "ACTIVE",
            userId: user.id,
          },
          update: {
            joinedAt: new Date(),
            removedAt: null,
            role: invitation.role,
            status: "ACTIVE",
            suspendedAt: null,
          },
          where: {
            companyId_userId: {
              companyId: invitation.companyId,
              userId: user.id,
            },
          },
        });
      }

      await auditIdentity({
        action: "organization.invitation.accepted",
        actorId: user?.id,
        companyId: invitation.companyId,
        entityId: invitation.id,
        entityType: "OrganizationInvitation",
      });

      return serviceOk(updated);
    } catch (error) {
      console.error("[IdentityManagement] acceptInvitation", error);
      return serviceError(
        "INTERNAL_ERROR",
        "Não foi possível aceitar o convite.",
      );
    }
  },

  async cancelInvitation(id: string, actor?: Pick<User, "id"> | null) {
    if (!isDatabaseConfigured()) {
      return serviceOk({ canceled: true, id, mode: "safe-fallback" });
    }

    try {
      const invitation = await prisma.organizationInvitation.update({
        data: {
          canceledAt: new Date(),
          status: "CANCELED",
        },
        where: { id },
      });

      await auditIdentity({
        action: "organization.invitation.canceled",
        actorId: actor?.id,
        companyId: invitation.companyId,
        entityId: invitation.id,
        entityType: "OrganizationInvitation",
      });

      return serviceOk(invitation);
    } catch (error) {
      console.error("[IdentityManagement] cancelInvitation", error);
      return serviceError("NOT_FOUND", "Convite não encontrado.");
    }
  },

  async declineInvitation(token: string, user?: Pick<User, "id"> | null) {
    if (!isDatabaseConfigured()) {
      return serviceOk({ declined: true, mode: "safe-fallback", token });
    }

    try {
      const invitation = await prisma.organizationInvitation.findUnique({
        where: { token },
      });
      if (!invitation)
        return serviceError("NOT_FOUND", "Convite não encontrado.");
      if (invitation.status !== "PENDING") {
        return serviceError("CONFLICT", "Convite não está pendente.");
      }

      const updated = await prisma.organizationInvitation.update({
        data: {
          declinedAt: new Date(),
          status: "DECLINED",
          userId: user?.id,
        },
        where: { id: invitation.id },
      });

      await auditIdentity({
        action: "organization.invitation.declined",
        actorId: user?.id,
        companyId: invitation.companyId,
        entityId: invitation.id,
        entityType: "OrganizationInvitation",
      });

      return serviceOk(updated);
    } catch (error) {
      console.error("[IdentityManagement] declineInvitation", error);
      return serviceError(
        "INTERNAL_ERROR",
        "Não foi possível recusar o convite.",
      );
    }
  },

  async createOrganization(
    input: z.infer<typeof createOrganizationSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de organizações.",
      );
    }

    try {
      const organization = await prisma.company.create({
        data: {
          billingEmail: input.billingEmail,
          document: input.document,
          name: input.name,
          ownerId: input.ownerId ?? actor?.id,
          slug: input.slug,
          type: organizationTypeToPrisma[input.type],
        },
      });

      const ownerId = input.ownerId ?? actor?.id;
      if (ownerId) {
        await prisma.organizationMember.upsert({
          create: {
            companyId: organization.id,
            joinedAt: new Date(),
            role: "OWNER",
            userId: ownerId,
          },
          update: { role: "OWNER", status: "ACTIVE" },
          where: {
            companyId_userId: { companyId: organization.id, userId: ownerId },
          },
        });
      }

      await auditIdentity({
        action: "organization.created",
        actorId: actor?.id,
        companyId: organization.id,
        entityId: organization.id,
        entityType: "Company",
      });

      return serviceOk(organization);
    } catch (error) {
      console.error("[IdentityManagement] createOrganization", error);
      return serviceError("CONFLICT", "Não foi possível criar a organização.");
    }
  },

  async createTeam(
    input: z.infer<typeof createTeamSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para criação real de equipes.",
      );
    }

    try {
      const team = await prisma.organizationTeam.create({
        data: {
          companyId: input.companyId,
          description: input.description,
          name: input.name,
          ownerId: input.ownerId ?? actor?.id,
          slug: input.slug,
        },
      });

      await auditIdentity({
        action: "organization.team.created",
        actorId: actor?.id,
        companyId: input.companyId,
        entityId: team.id,
        entityType: "OrganizationTeam",
      });

      return serviceOk(team);
    } catch (error) {
      console.error("[IdentityManagement] createTeam", error);
      return serviceError("CONFLICT", "Não foi possível criar a equipe.");
    }
  },

  async inviteMember(
    input: z.infer<typeof inviteMemberSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para envio real de convites.",
      );
    }

    try {
      const invitation = await prisma.organizationInvitation.create({
        data: {
          companyId: input.companyId,
          email: input.email.toLowerCase(),
          expiresAt: addDays(new Date(), input.expiresInDays),
          invitedById: actor?.id,
          role: roleToPrisma[input.role],
          token: crypto.randomUUID(),
        },
      });

      await auditIdentity({
        action: "organization.invitation.created",
        actorId: actor?.id,
        companyId: input.companyId,
        entityId: invitation.id,
        entityType: "OrganizationInvitation",
        metadata: { email: input.email, role: input.role },
      });

      return serviceOk(invitation);
    } catch (error) {
      console.error("[IdentityManagement] inviteMember", error);
      return serviceError("CONFLICT", "Não foi possível criar o convite.");
    }
  },

  async listInvitations(filters: InvitationListQuery = {}) {
    if (!isDatabaseConfigured()) {
      return serviceOk({
        data: fallbackInvitations,
        total: fallbackInvitations.length,
      });
    }

    try {
      const invitations = await prisma.organizationInvitation.findMany({
        include: { company: { select: { id: true, name: true, slug: true } } },
        orderBy: { createdAt: filters.order ?? "desc" },
        take: 100,
        where: {
          companyId: filters.organization,
          email: filters.q
            ? { contains: filters.q, mode: "insensitive" }
            : undefined,
          status: filters.status
            ? invitationStatusToPrisma[filters.status]
            : undefined,
        },
      });

      return serviceOk({
        data: invitations.map((invitation) => ({
          ...invitation,
          companyName: invitation.company.name,
          roleLabel: roleFromPrisma[invitation.role],
          statusLabel: invitationStatusFromPrisma[invitation.status],
        })),
        total: invitations.length,
      });
    } catch (error) {
      console.error("[IdentityManagement] listInvitations", error);
      return serviceOk({
        data: fallbackInvitations,
        total: fallbackInvitations.length,
      });
    }
  },

  async listOrganizations(filters: IdentityListQuery = {}) {
    if (!isDatabaseConfigured())
      return serviceOk(fallbackOrganizations(filters));

    try {
      const search = filters.q;
      const where: Prisma.CompanyWhereInput = {
        deletedAt: null,
        status: filters.status ? statusToPrisma[filters.status] : undefined,
        type: filters.type ? organizationTypeToPrisma[filters.type] : undefined,
        OR: search
          ? [
              { name: { contains: search, mode: "insensitive" } },
              { slug: { contains: search, mode: "insensitive" } },
              { billingEmail: { contains: search, mode: "insensitive" } },
            ]
          : undefined,
      };

      const organizations = await prisma.company.findMany({
        include: {
          _count: {
            select: {
              invitations: true,
              licenses: true,
              members: true,
              teams: true,
            },
          },
          owner: { select: { fullName: true, id: true } },
        },
        orderBy:
          filters.sort === "name"
            ? { name: filters.order ?? "asc" }
            : { createdAt: filters.order ?? "desc" },
        take: 100,
        where,
      });

      return serviceOk({
        data: organizations.map((organization) => ({
          ...organization,
          invitationsCount: organization._count.invitations,
          licensesCount: organization._count.licenses,
          membersCount: organization._count.members,
          ownerName: organization.owner?.fullName ?? null,
          productsCount: 0,
          teamsCount: organization._count.teams,
          typeLabel: organizationTypeFromPrisma[organization.type],
        })),
        total: organizations.length,
      });
    } catch (error) {
      console.error("[IdentityManagement] listOrganizations", error);
      return serviceOk(fallbackOrganizations(filters));
    }
  },

  async listTeams(filters: IdentityListQuery = {}) {
    if (!isDatabaseConfigured()) {
      return serviceOk({ data: fallbackTeams, total: fallbackTeams.length });
    }

    try {
      const teams = await prisma.organizationTeam.findMany({
        include: {
          _count: { select: { members: true } },
          company: { select: { id: true, name: true, slug: true } },
          owner: { select: { fullName: true, id: true } },
        },
        orderBy:
          filters.sort === "name"
            ? { name: filters.order ?? "asc" }
            : { createdAt: filters.order ?? "desc" },
        take: 100,
        where: {
          companyId: filters.organization,
          deletedAt: null,
          name: filters.q
            ? { contains: filters.q, mode: "insensitive" }
            : undefined,
          status: filters.status ? statusToPrisma[filters.status] : undefined,
        },
      });

      return serviceOk({
        data: teams.map((team) => ({
          ...team,
          companyName: team.company.name,
          membersCount: team._count.members,
          ownerName: team.owner?.fullName ?? null,
          statusLabel: statusFromPrisma[team.status],
        })),
        total: teams.length,
      });
    } catch (error) {
      console.error("[IdentityManagement] listTeams", error);
      return serviceOk({ data: fallbackTeams, total: fallbackTeams.length });
    }
  },

  async listUsers(filters: IdentityListQuery = {}) {
    if (!isDatabaseConfigured()) return serviceOk(fallbackUsers(filters));

    try {
      const search = filters.q;
      const users = await prisma.user.findMany({
        include: {
          _count: {
            select: {
              devices: true,
              feedbacks: true,
              licenses: true,
              organizationMemberships: true,
            },
          },
          company: { select: { id: true, name: true, slug: true } },
          organizationMemberships: {
            include: {
              company: { select: { id: true, name: true, slug: true } },
              team: { select: { id: true, name: true, slug: true } },
            },
            take: 10,
          },
        },
        orderBy:
          filters.sort === "email"
            ? { email: filters.order ?? "asc" }
            : filters.sort === "name"
              ? { fullName: filters.order ?? "asc" }
              : { createdAt: filters.order ?? "desc" },
        take: 100,
        where: {
          companyId: filters.organization,
          deletedAt: null,
          status: filters.status ? statusToPrisma[filters.status] : undefined,
          OR: search
            ? [
                { email: { contains: search, mode: "insensitive" } },
                { fullName: { contains: search, mode: "insensitive" } },
              ]
            : undefined,
        },
      });

      return serviceOk({
        data: users.map((user) => ({
          ...user,
          devicesCount: user._count.devices,
          feedbacksCount: user._count.feedbacks,
          licensesCount: user._count.licenses,
          membershipsCount: user._count.organizationMemberships,
          organizationName: user.company?.name ?? null,
          statusLabel: statusFromPrisma[user.status],
        })),
        total: users.length,
      });
    } catch (error) {
      console.error("[IdentityManagement] listUsers", error);
      return serviceOk(fallbackUsers(filters));
    }
  },

  async updateMember(
    id: string,
    input: z.infer<typeof updateMemberSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para alteração real de membros.",
      );
    }

    try {
      const member = await prisma.organizationMember.update({
        data: {
          role: input.role ? roleToPrisma[input.role] : undefined,
          status: input.status ? statusToPrisma[input.status] : undefined,
          suspendedAt: input.status === "suspended" ? new Date() : undefined,
          teamId: input.teamId,
        },
        where: { id },
      });

      await auditIdentity({
        action: "organization.member.updated",
        actorId: actor?.id,
        companyId: member.companyId,
        entityId: member.id,
        entityType: "OrganizationMember",
        metadata: input,
      });

      return serviceOk(member);
    } catch (error) {
      console.error("[IdentityManagement] updateMember", error);
      return serviceError("NOT_FOUND", "Membro não encontrado.");
    }
  },

  async updateTeam(
    id: string,
    input: z.infer<typeof updateTeamSchema>,
    actor?: Pick<User, "id"> | null,
  ) {
    if (!isDatabaseConfigured()) {
      return serviceError(
        "INTERNAL_ERROR",
        "DATABASE_URL não configurado para alteração real de equipes.",
      );
    }

    try {
      const team = await prisma.organizationTeam.update({
        data: {
          description: input.description,
          name: input.name,
          ownerId: input.ownerId,
          status: input.status ? statusToPrisma[input.status] : undefined,
        },
        where: { id },
      });

      await auditIdentity({
        action: "organization.team.updated",
        actorId: actor?.id,
        companyId: team.companyId,
        entityId: team.id,
        entityType: "OrganizationTeam",
        metadata: input,
      });

      return serviceOk(team);
    } catch (error) {
      console.error("[IdentityManagement] updateTeam", error);
      return serviceError("NOT_FOUND", "Equipe não encontrada.");
    }
  },
};
