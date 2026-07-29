import { apiOk } from "@/server/api/http";
import { tokenTtl } from "@/server/nexact-id/tokens";

export function GET() {
  return apiOk({
    name: "NEXACT ID",
    status: "operational",
    version: "1.0.0",
    capabilities: [
      "register",
      "login",
      "logout",
      "password-recovery",
      "password-change",
      "email-verification",
      "session-refresh",
      "session-management",
      "2fa-ready",
    ],
    tokenPolicy: {
      accessTokenTtlSeconds: tokenTtl.accessTokenSeconds,
      refreshTokenRotation: true,
      refreshTokenTtlSeconds: tokenTtl.refreshTokenSeconds,
    },
  });
}
