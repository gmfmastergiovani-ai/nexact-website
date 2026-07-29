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
  { href: "/admin/users", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/organizations", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/roles", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/products", permission: "apps:write", roles: ["admin"] },
  { href: "/admin/apps", permission: "apps:write", roles: ["admin"] },
  { href: "/admin/licenses", permission: "licenses:write", roles: ["admin"] },
  {
    href: "/admin/devices",
    permission: "licenses:read",
    roles: ["admin", "support"],
  },
  { href: "/admin/plans", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/payments", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/downloads", permission: "apps:write", roles: ["admin"] },
  { href: "/admin/releases", permission: "apps:write", roles: ["admin"] },
  { href: "/admin/content", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/blog", permission: "admin:write", roles: ["admin"] },
  {
    href: "/admin/help-center",
    permission: "admin:write",
    roles: ["admin", "support"],
  },
  {
    href: "/admin/feedback",
    permission: "feedback:read",
    roles: ["admin", "support"],
  },
  { href: "/admin/notifications", permission: "admin:write", roles: ["admin"] },
  {
    href: "/admin/analytics",
    permission: "admin:read",
    roles: ["admin", "support"],
  },
  { href: "/admin/logs", permission: "admin:read", roles: ["admin"] },
  { href: "/admin/audit", permission: "admin:read", roles: ["admin"] },
  { href: "/admin/ai", permission: "admin:write", roles: ["admin"] },
  { href: "/admin/settings", permission: "admin:write", roles: ["admin"] },
];
