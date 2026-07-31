import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import {
  evaluationContextSchema,
  remoteConfigService,
} from "@/server/remote-config";
import { serviceError } from "@/server/services/service-result";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const parsed = evaluationContextSchema.safeParse({
    channel: request.nextUrl.searchParams.get("channel") ?? undefined,
    groups: request.nextUrl.searchParams.getAll("group"),
    organizationId: user.data.companyId ?? undefined,
    product: request.nextUrl.searchParams.get("product"),
    region: request.nextUrl.searchParams.get("region") ?? undefined,
    userId: user.data.id,
    version: request.nextUrl.searchParams.get("version") ?? undefined,
  });
  if (!parsed.success)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Contexto de configuração inválido.", {
        issues: parsed.error.issues,
      }),
    );
  const result = await runNexactIdAction(() =>
    remoteConfigService.resolve(parsed.data),
  );
  const response = apiFromServiceResult(result);
  if (result.ok) {
    response.headers.set(
      "Cache-Control",
      `private, max-age=${result.data.ttlSeconds}, stale-if-error=86400`,
    );
    response.headers.set("ETag", `\"${result.data.etag}\"`);
    response.headers.set("X-Config-Version", String(result.data.version));
  }
  return response;
}
