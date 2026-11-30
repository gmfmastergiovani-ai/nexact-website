import { bdDeployment } from "./deployment";
export const bdSessionCookieName = (id: string) =>
  "bd-session-" + id.toLowerCase();
export function bdCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: bdDeployment.cookiePath,
    maxAge: 30 * 86400,
  };
}
