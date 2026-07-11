import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const protectedApiPrefixes = ["/api/admin", "/api/internal"];

const securityHeaders = {
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "0",
} as const;

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const response = NextResponse.next();

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  const isProtectedApi = protectedApiPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isProtectedApi && !request.headers.get("authorization")) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Token ausente." }, ok: false },
      { status: 401 },
    );
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
