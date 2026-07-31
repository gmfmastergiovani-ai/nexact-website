import type { NextRequest } from "next/server";

import { apiFromServiceResult } from "@/server/api/http";
import { parseJsonBody } from "@/server/api/request";
import {
  requireNexactIdUser,
  runNexactIdAction,
} from "@/server/nexact-id/route-handlers";
import { serviceError } from "@/server/services/service-result";
import { syncPullSchema, syncPushSchema, syncService } from "@/server/sync";

export async function GET(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const parsed = syncPullSchema.safeParse(
    Object.fromEntries(request.nextUrl.searchParams.entries()),
  );
  if (!parsed.success)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Consulta incremental inválida.", {
        issues: parsed.error.issues,
      }),
    );
  return apiFromServiceResult(
    await runNexactIdAction(() => syncService.pull(parsed.data, user.data)),
  );
}

export async function POST(request: NextRequest) {
  const user = await requireNexactIdUser(request);
  if (!user.ok) return apiFromServiceResult(user);
  const body = await parseJsonBody<unknown>(request);
  if (!body.ok) return apiFromServiceResult(body);
  const parsed = syncPushSchema.safeParse(body.data);
  if (!parsed.success)
    return apiFromServiceResult(
      serviceError("VALIDATION_ERROR", "Lote de sincronização inválido.", {
        issues: parsed.error.issues,
      }),
    );
  return apiFromServiceResult(
    await runNexactIdAction(() => syncService.push(parsed.data, user.data)),
  );
}
