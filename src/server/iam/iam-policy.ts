import type { UserRole } from "@prisma/client";

export type IamPermissionKey =
  | "admin:read"
  | "admin:write"
  | "ai:administer"
  | "analytics:view"
  | "audit:view"
  | "catalog:administer"
  | "catalog:view"
  | "content:publish"
  | "devices:administer"
  | "devices:view"
  | "downloads:administer"
  | "feedback:moderate"
  | "feedback:read"
  | "feedback:write"
  | "iam:administer"
  | "iam:view"
  | "licenses:administer"
  | "licenses:read"
  | "notifications:administer"
  | "organizations:administer"
  | "organizations:view"
  | "products:administer"
  | "products:view"
  | "releases:administer"
  | "settings:configure"
  | "users:administer"
  | "users:view";

export type IamRoleSlug =
  | "admin"
  | "beta-tester"
  | "developer"
  | "finance"
  | "guest"
  | "manager"
  | "moderator"
  | "support"
  | "super-admin"
  | "user";

export type IamPermissionDefinition = {
  action:
    | "ADMINISTER"
    | "APPROVE"
    | "CONFIGURE"
    | "CREATE"
    | "DELETE"
    | "EDIT"
    | "EXPORT"
    | "IMPORT"
    | "PUBLISH"
    | "VIEW";
  description: string;
  key: IamPermissionKey;
  module: string;
  scope:
    "ORGANIZATION" | "PLATFORM" | "PRODUCT" | "PROJECT" | "RESOURCE" | "TEAM";
};

export type IamRoleDefinition = {
  description: string;
  inherits?: IamRoleSlug[];
  name: string;
  permissions: IamPermissionKey[];
  priority: number;
  slug: IamRoleSlug;
  system: boolean;
};

export const iamPermissions: readonly IamPermissionDefinition[] = [
  {
    action: "VIEW",
    description: "Visualizar NEXACT Admin e recursos administrativos básicos.",
    key: "admin:read",
    module: "admin",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description: "Administrar módulos centrais da plataforma.",
    key: "admin:write",
    module: "admin",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar usuários e perfis.",
    key: "users:view",
    module: "users",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description: "Criar, editar, suspender e administrar usuários.",
    key: "users:administer",
    module: "users",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar organizações, equipes e membros.",
    key: "organizations:view",
    module: "organizations",
    scope: "ORGANIZATION",
  },
  {
    action: "ADMINISTER",
    description: "Administrar organizações, equipes, membros e convites.",
    key: "organizations:administer",
    module: "organizations",
    scope: "ORGANIZATION",
  },
  {
    action: "VIEW",
    description: "Visualizar papéis, permissões e políticas.",
    key: "iam:view",
    module: "iam",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description: "Administrar papéis, permissões, políticas e atribuições.",
    key: "iam:administer",
    module: "iam",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar catálogo de produtos e recursos.",
    key: "products:view",
    module: "products",
    scope: "PRODUCT",
  },
  {
    action: "ADMINISTER",
    description: "Administrar produtos, recursos e módulos.",
    key: "products:administer",
    module: "products",
    scope: "PRODUCT",
  },
  {
    action: "VIEW",
    description: "Visualizar catálogo comercial.",
    key: "catalog:view",
    module: "catalog",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description:
      "Administrar catálogo comercial, planos, pacotes e benefícios.",
    key: "catalog:administer",
    module: "catalog",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar licenças e validações.",
    key: "licenses:read",
    module: "licenses",
    scope: "ORGANIZATION",
  },
  {
    action: "ADMINISTER",
    description: "Administrar licenças, renovações, revogações e limites.",
    key: "licenses:administer",
    module: "licenses",
    scope: "ORGANIZATION",
  },
  {
    action: "VIEW",
    description: "Visualizar dispositivos vinculados.",
    key: "devices:view",
    module: "devices",
    scope: "ORGANIZATION",
  },
  {
    action: "ADMINISTER",
    description: "Administrar dispositivos e revogações.",
    key: "devices:administer",
    module: "devices",
    scope: "ORGANIZATION",
  },
  {
    action: "ADMINISTER",
    description: "Administrar downloads e instaladores.",
    key: "downloads:administer",
    module: "downloads",
    scope: "PRODUCT",
  },
  {
    action: "ADMINISTER",
    description: "Administrar releases e publicação de versões.",
    key: "releases:administer",
    module: "releases",
    scope: "PRODUCT",
  },
  {
    action: "VIEW",
    description: "Visualizar feedbacks.",
    key: "feedback:read",
    module: "feedback",
    scope: "PRODUCT",
  },
  {
    action: "CREATE",
    description: "Enviar feedbacks.",
    key: "feedback:write",
    module: "feedback",
    scope: "PRODUCT",
  },
  {
    action: "APPROVE",
    description: "Triar, moderar e responder feedbacks.",
    key: "feedback:moderate",
    module: "feedback",
    scope: "PRODUCT",
  },
  {
    action: "PUBLISH",
    description: "Publicar conteúdo institucional, blog e documentação.",
    key: "content:publish",
    module: "content",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description: "Administrar notificações e templates.",
    key: "notifications:administer",
    module: "notifications",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar analytics e métricas.",
    key: "analytics:view",
    module: "analytics",
    scope: "PLATFORM",
  },
  {
    action: "VIEW",
    description: "Visualizar auditoria e logs críticos.",
    key: "audit:view",
    module: "audit",
    scope: "PLATFORM",
  },
  {
    action: "CONFIGURE",
    description: "Configurar ambiente, flags e segurança.",
    key: "settings:configure",
    module: "settings",
    scope: "PLATFORM",
  },
  {
    action: "ADMINISTER",
    description: "Administrar IA e automações internas.",
    key: "ai:administer",
    module: "ai",
    scope: "PLATFORM",
  },
] as const;

export const iamRoleDefinitions: readonly IamRoleDefinition[] = [
  {
    description: "Controle total da Plataforma NEXACT.",
    name: "Super Administrador",
    permissions: iamPermissions.map((permission) => permission.key),
    priority: 1000,
    slug: "super-admin",
    system: true,
  },
  {
    description: "Administração operacional ampla, sem substituir super admin.",
    inherits: ["manager", "moderator"],
    name: "Administrador",
    permissions: [
      "admin:read",
      "admin:write",
      "users:view",
      "users:administer",
      "organizations:view",
      "organizations:administer",
      "iam:view",
      "products:view",
      "products:administer",
      "catalog:view",
      "catalog:administer",
      "licenses:read",
      "licenses:administer",
      "devices:view",
      "devices:administer",
      "downloads:administer",
      "releases:administer",
      "analytics:view",
      "audit:view",
      "settings:configure",
      "notifications:administer",
    ],
    priority: 900,
    slug: "admin",
    system: true,
  },
  {
    description: "Gestão de organização, equipe e operação comercial.",
    name: "Gestor",
    permissions: [
      "admin:read",
      "organizations:view",
      "products:view",
      "catalog:view",
      "licenses:read",
      "devices:view",
      "feedback:read",
      "analytics:view",
    ],
    priority: 600,
    slug: "manager",
    system: true,
  },
  {
    description: "Triagem de feedbacks e conteúdo colaborativo.",
    name: "Moderador",
    permissions: ["admin:read", "feedback:read", "feedback:moderate"],
    priority: 500,
    slug: "moderator",
    system: true,
  },
  {
    description: "Suporte operacional e atendimento.",
    name: "Suporte",
    permissions: [
      "admin:read",
      "users:view",
      "organizations:view",
      "licenses:read",
      "devices:view",
      "feedback:read",
      "feedback:moderate",
    ],
    priority: 500,
    slug: "support",
    system: true,
  },
  {
    description: "Administração financeira e de licenças.",
    name: "Financeiro",
    permissions: [
      "admin:read",
      "organizations:view",
      "licenses:read",
      "licenses:administer",
      "catalog:view",
      "analytics:view",
    ],
    priority: 500,
    slug: "finance",
    system: true,
  },
  {
    description: "Operação técnica de produtos, releases e downloads.",
    name: "Desenvolvedor",
    permissions: [
      "admin:read",
      "products:view",
      "products:administer",
      "downloads:administer",
      "releases:administer",
      "feedback:read",
      "audit:view",
      "ai:administer",
    ],
    priority: 700,
    slug: "developer",
    system: true,
  },
  {
    description: "Usuário participante de testes beta.",
    name: "Beta Tester",
    permissions: [
      "products:view",
      "licenses:read",
      "feedback:read",
      "feedback:write",
    ],
    priority: 300,
    slug: "beta-tester",
    system: true,
  },
  {
    description: "Usuário padrão do ecossistema.",
    name: "Usuário",
    permissions: [
      "products:view",
      "licenses:read",
      "devices:view",
      "feedback:write",
    ],
    priority: 200,
    slug: "user",
    system: true,
  },
  {
    description: "Acesso mínimo e temporário.",
    name: "Convidado",
    permissions: ["products:view"],
    priority: 100,
    slug: "guest",
    system: true,
  },
] as const;

export const prismaUserRoleToIamRole = {
  ADMIN: "admin",
  BETA_TESTER: "beta-tester",
  CLIENT: "user",
  DEVELOPER: "developer",
  SUPPORT: "support",
} satisfies Record<UserRole, IamRoleSlug>;

export const legacyPermissionMap = {
  "admin:read": "admin:read",
  "admin:write": "admin:write",
  "apps:read": "products:view",
  "apps:write": "products:administer",
  "feedback:read": "feedback:read",
  "feedback:write": "feedback:write",
  "licenses:read": "licenses:read",
  "licenses:write": "licenses:administer",
} as const;

export function getRoleDefinition(slug: IamRoleSlug) {
  return iamRoleDefinitions.find((role) => role.slug === slug);
}

function collectRolePermissions(
  slug: IamRoleSlug,
  visited = new Set<IamRoleSlug>(),
) {
  if (visited.has(slug)) return new Set<IamPermissionKey>();
  visited.add(slug);

  const role = getRoleDefinition(slug);
  const permissions = new Set<IamPermissionKey>(role?.permissions ?? []);

  for (const parent of role?.inherits ?? []) {
    for (const permission of collectRolePermissions(parent, visited)) {
      permissions.add(permission);
    }
  }

  return permissions;
}

export function hasIamPermission(
  role: UserRole | IamRoleSlug,
  permission: IamPermissionKey,
) {
  const roleSlug =
    role in prismaUserRoleToIamRole
      ? prismaUserRoleToIamRole[role as UserRole]
      : (role as IamRoleSlug);

  return collectRolePermissions(roleSlug).has(permission);
}

export function hasLegacyPermission(
  role: UserRole,
  legacyPermission: keyof typeof legacyPermissionMap,
) {
  return hasIamPermission(role, legacyPermissionMap[legacyPermission]);
}
