import type { AuthProvider, Permission, UserRole } from "@/server/domain";

export const authProviders: readonly AuthProvider[] = [
  "credentials",
  "google",
  "microsoft",
  "github",
  "apple",
  "magic-link",
];

export const rbacMatrix: Record<UserRole, readonly Permission[]> = {
  admin: [
    "apps:read",
    "apps:write",
    "licenses:read",
    "licenses:write",
    "feedback:read",
    "admin:read",
  ],
  member: ["apps:read", "licenses:read", "feedback:read", "feedback:write"],
  owner: [
    "apps:read",
    "apps:write",
    "licenses:read",
    "licenses:write",
    "feedback:read",
    "feedback:write",
    "admin:read",
    "admin:write",
  ],
  support: ["apps:read", "licenses:read", "feedback:read", "admin:read"],
  viewer: ["apps:read", "licenses:read"],
};

export const tokenArchitecture = {
  accessTokenTtlMinutes: 15,
  refreshTokenRotation: true,
  sessionPersistence: true,
  twoFactorMethods: ["totp", "email-code", "recovery-codes"],
} as const;
