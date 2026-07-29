import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const protectedApiPrefixes = ["/api/admin", "/api/internal"];
const apiPrefixes = ["/api/"];

type RateBucket = {
  count: number;
  resetAt: number;
};

const rateBuckets = new Map<string, RateBucket>();

const securityHeaders = {
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "0",
} as const;

const buildCorsHeaders = () => {
  const origin = process.env.API_CORS_ORIGIN ?? "https://www.nexact.com.br";

  return {
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers":
      "Authorization, Content-Type, X-NEXACT-Client, X-Request-ID",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Max-Age": "86400",
  } as const;
};

const checkProxyRateLimit = (request: NextRequest) => {
  const limit = Number(process.env.API_RATE_LIMIT_MAX ?? 240);
  const windowSeconds = Number(process.env.API_RATE_LIMIT_WINDOW_SECONDS ?? 60);
  const key =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "anonymous";
  const now = Date.now();
  const current = rateBuckets.get(key);

  if (!current || current.resetAt < now) {
    rateBuckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return {
      allowed: true,
      remaining: limit - 1,
      resetAt: now + windowSeconds * 1000,
    };
  }

  if (current.count >= limit) {
    return { allowed: false, remaining: 0, resetAt: current.resetAt };
  }

  current.count += 1;
  return {
    allowed: true,
    remaining: limit - current.count,
    resetAt: current.resetAt,
  };
};

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const response = NextResponse.next();
  const isApi = apiPrefixes.some((prefix) => pathname.startsWith(prefix));

  Object.entries(securityHeaders).forEach(([key, value]) => {
    response.headers.set(key, value);
  });

  if (isApi) {
    Object.entries(buildCorsHeaders()).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    if (request.method === "OPTIONS") {
      return new NextResponse(null, {
        headers: {
          ...securityHeaders,
          ...buildCorsHeaders(),
        },
        status: 204,
      });
    }

    const rateLimit = checkProxyRateLimit(request);
    response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
    response.headers.set("X-RateLimit-Reset", String(rateLimit.resetAt));

    if (!rateLimit.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "RATE_LIMITED",
            message: "Limite de requisições excedido.",
          },
          ok: false,
        },
        {
          headers: {
            ...securityHeaders,
            ...buildCorsHeaders(),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(rateLimit.resetAt),
          },
          status: 429,
        },
      );
    }
  }

  const isProtectedApi = protectedApiPrefixes.some((prefix) =>
    pathname.startsWith(prefix),
  );

  if (isProtectedApi && !request.headers.get("authorization")) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "Token ausente." }, ok: false },
      { headers: { ...securityHeaders, ...buildCorsHeaders() }, status: 401 },
    );
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
