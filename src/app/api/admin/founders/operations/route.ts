import type { NextRequest } from "next/server";

import { apiOk } from "@/server/api/http";
import { platformApiAuthService } from "@/server/platform-api";

const base = () =>
  (process.env.PLATFORM_API_BASE_URL ?? "https://platform-api-pilot.up.railway.app").replace(/\/+$/, "");

export async function GET(request: NextRequest) {
  const actor = await platformApiAuthService.requireAdminRead(request);
  if (!actor.ok) {
    const status = actor.error.code === "UNAUTHORIZED" ? 401 : actor.error.code === "FORBIDDEN" ? 403 : 500;
    return Response.json({ error: actor.error, ok: false }, { status });
  }
  const response = await fetch(`${base()}/v1/admin/founders`, {
    cache: "no-store",
    headers: { Accept: "application/json", Authorization: `Bearer ${actor.data.accessToken}`, "User-Agent": "NEXACT-Website-Admin/1.0" },
  });
  if (!response.ok) return Response.json({ error: { message: "Não foi possível consultar a operação Founder." }, ok: false }, { status: response.status });
  return apiOk(await response.json());
}

