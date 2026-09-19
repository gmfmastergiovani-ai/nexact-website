import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

const DEFAULT_PLATFORM_API_BASE_URL =
  "https://platform-api-pilot.up.railway.app";
const ACCESS_COOKIE = "nexact_founder_access";
const REFRESH_COOKIE = "nexact_founder_refresh";

type TokenPair = { access_token: string; expires_in: number; refresh_token: string };

const baseUrl = () =>
  (process.env.PLATFORM_API_BASE_URL ?? DEFAULT_PLATFORM_API_BASE_URL).replace(
    /\/+$/,
    "",
  );

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  maxAge,
  path: "/",
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
});

const setSessionCookies = (response: NextResponse, tokens: TokenPair) => {
  response.cookies.set(
    ACCESS_COOKIE,
    tokens.access_token,
    cookieOptions(Math.max(60, tokens.expires_in || 900)),
  );
  response.cookies.set(
    REFRESH_COOKIE,
    tokens.refresh_token,
    cookieOptions(60 * 60 * 24 * 30),
  );
};

export const clearFounderSession = (response: NextResponse) => {
  response.cookies.set(ACCESS_COOKIE, "", cookieOptions(0));
  response.cookies.set(REFRESH_COOKIE, "", cookieOptions(0));
};

export const assertSameOrigin = (request: NextRequest) => {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
};

const callPlatform = (
  path: string,
  accessToken: string | undefined,
  init?: RequestInit,
) =>
  fetch(`${baseUrl()}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(init?.headers ?? {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      "User-Agent": "NEXACT-Website-Founder/1.0",
    },
  });

const readTokens = async (response: Response): Promise<TokenPair | null> => {
  const value = (await response.json().catch(() => null)) as TokenPair | null;
  return value?.access_token && value.refresh_token ? value : null;
};

const refreshSession = async (request: NextRequest) => {
  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
  if (!refreshToken) return null;
  const response = await callPlatform("/v1/auth/refresh", undefined, {
    body: JSON.stringify({ refresh_token: refreshToken }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  return response.ok ? readTokens(response) : null;
};

export async function createFounderSession(
  request: NextRequest,
  credentials: { email: string; password: string },
) {
  const platform = await callPlatform("/v1/auth/login", undefined, {
    body: JSON.stringify(credentials),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  const tokens = platform.ok ? await readTokens(platform) : null;
  if (!tokens) {
    return NextResponse.json(
      { error: "Não foi possível autenticar esta conta na NEXACT Platform." },
      { status: platform.status === 429 ? 429 : 401 },
    );
  }
  const response = NextResponse.json({ authenticated: true });
  setSessionCookies(response, tokens);
  return response;
}

export async function destroyFounderSession(request: NextRequest) {
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  if (access) {
    await callPlatform("/v1/auth/logout", access, { method: "POST" }).catch(
      () => undefined,
    );
  }
  const response = NextResponse.json({ authenticated: false });
  clearFounderSession(response);
  return response;
}

const copyResponse = async (platform: Response) => {
  const contentType = platform.headers.get("content-type") ?? "application/json";
  return new NextResponse(await platform.arrayBuffer(), {
    headers: { "Content-Type": contentType },
    status: platform.status,
  });
};

export async function forwardFounderRequest(
  request: NextRequest,
  path: string,
  init?: RequestInit,
) {
  let access = request.cookies.get(ACCESS_COOKIE)?.value;
  let platform = await callPlatform(path, access, init);
  let tokens: TokenPair | null = null;
  if (platform.status === 401) {
    tokens = await refreshSession(request);
    if (tokens) {
      access = tokens.access_token;
      platform = await callPlatform(path, access, init);
    }
  }
  const response = await copyResponse(platform);
  if (tokens) setSessionCookies(response, tokens);
  if (platform.status === 401 && !tokens) clearFounderSession(response);
  return response;
}

export async function forwardPublicFounderRequest(path: string) {
  return copyResponse(await callPlatform(path, undefined));
}

