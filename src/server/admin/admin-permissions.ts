import type { Permission, UserRole } from "@/server/domain";

export type AdminRoutePermission = {
  href: string;
  permission: Permission;
  roles: readonly UserRole[];
};

export const adminRoutePermissions: readonly AdminRoutePermission[] = [
  { href: "/admin", permission: "admin:read", roles: ["admin"] },
  {
    href: "/admin/dashboard",
    permission: "admin:read",
    roles: ["admin", "support"],
  },
  { href: "/admin/users", permission: "users:administer", roles: ["admin"] },
  {
    href: "/admin/organizations",
    permission: "organizations:administer",
    roles: ["admin"],
  },
  { href: "/admin/roles", permission: "iam:administer", roles: ["admin"] },
  {
    href: "/admin/products",
    permission: "products:administer",
    roles: ["admin"],
  },
  { href: "/admin/apps", permission: "products:administer", roles: ["admin"] },
  {
    href: "/admin/licenses",
    permission: "licenses:administer",
    roles: ["admin"],
  },
  {
    href: "/admin/devices",
    permission: "devices:view",
    roles: ["admin", "support"],
  },
  { href: "/admin/plans", permission: "catalog:administer", roles: ["admin"] },
  {
    href: "/admin/payments",
    permission: "licenses:administer",
    roles: ["admin"],
  },
  {
    href: "/admin/downloads",
    permission: "downloads:administer",
    roles: ["admin"],
  },
  {
    href: "/admin/releases",
    permission: "releases:administer",
    roles: ["admin"],
  },
  { href: "/admin/content", permission: "content:publish", roles: ["admin"] },
  { href: "/admin/blog", permission: "content:publish", roles: ["admin"] },
  {
    href: "/admin/help-center",
    permission: "content:publish",
    roles: ["admin", "support"],
  },
  {
    href: "/admin/feedback",
    permission: "feedback:read",
    roles: ["admin", "support"],
  },
  {
    href: "/admin/notifications",
    permission: "notifications:administer",
    roles: ["admin"],
  },
  {
    href: "/admin/analytics",
    permission: "analytics:view",
    roles: ["admin", "support"],
  },
  { href: "/admin/logs", permission: "audit:view", roles: ["admin"] },
  { href: "/admin/audit", permission: "audit:view", roles: ["admin"] },
  { href: "/admin/ai", permission: "ai:administer", roles: ["admin"] },
  {
    href: "/admin/settings",
    permission: "settings:configure",
    roles: ["admin"],
  },
];
